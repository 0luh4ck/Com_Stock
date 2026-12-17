import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import ts from 'typescript';

const ROOT = process.cwd();
const MAX_FUNCTIONS_PER_FILE = 5;
const MAX_FILES_PER_FOLDER = 10;
const LIMITED_ROOTS = ['apps/*/src', 'apps/*/tests', 'packages/*/src', 'packages/*/tests'];
const EXCLUDED_SEGMENTS = ['components/ui', 'generated', 'node_modules', 'dist'];
const SOURCE_EXTENSIONS = ['.ts', '.tsx'];

function isExcluded(path: string): boolean {
  const normalized = path.split('\\').join('/');
  return EXCLUDED_SEGMENTS.some((segment) => normalized.includes(`/${segment}`));
}

function listDirectories(base: string): string[] {
  try {
    return readdirSync(base).filter((entry) => statSync(join(base, entry)).isDirectory());
  } catch {
    return [];
  }
}

function resolveRoots(): string[] {
  return LIMITED_ROOTS.flatMap((pattern) => {
    const [parent, , leaf] = pattern.split('/');
    return listDirectories(join(ROOT, parent ?? '')).map((name) =>
      join(ROOT, parent ?? '', name, leaf ?? ''),
    );
  }).filter(existsDirectory);
}

function existsDirectory(path: string): boolean {
  try {
    return statSync(path).isDirectory();
  } catch {
    return false;
  }
}

function walkDirectories(directory: string): string[] {
  const children = listDirectories(directory)
    .map((name) => join(directory, name))
    .filter((child) => !isExcluded(`/${relative(ROOT, child)}`));
  return [directory, ...children.flatMap(walkDirectories)];
}

function sourceFilesOf(directory: string): string[] {
  return readdirSync(directory)
    .filter((name) => SOURCE_EXTENSIONS.some((extension) => name.endsWith(extension)))
    .map((name) => join(directory, name))
    .filter((path) => statSync(path).isFile());
}

function isAssignedFunction(node: ts.Node): boolean {
  if (!ts.isArrowFunction(node) && !ts.isFunctionExpression(node)) return false;
  const parent = node.parent;
  return (
    ts.isVariableDeclaration(parent) ||
    ts.isPropertyAssignment(parent) ||
    ts.isPropertyDeclaration(parent) ||
    ts.isExportAssignment(parent)
  );
}

function isCountedFunction(node: ts.Node): boolean {
  return (
    ts.isFunctionDeclaration(node) ||
    ts.isMethodDeclaration(node) ||
    ts.isConstructorDeclaration(node) ||
    ts.isGetAccessorDeclaration(node) ||
    ts.isSetAccessorDeclaration(node) ||
    isAssignedFunction(node)
  );
}

function countFunctions(source: ts.SourceFile): number {
  let total = 0;
  const visit = (node: ts.Node): void => {
    if (isCountedFunction(node)) total += 1;
    ts.forEachChild(node, visit);
  };
  visit(source);
  return total;
}

function collectCommentRanges(text: string, source: ts.SourceFile): Map<number, number> {
  const comments = new Map<number, number>();
  const remember = (ranges: ts.CommentRange[] | undefined): void => {
    for (const range of ranges ?? []) comments.set(range.pos, range.pos);
  };
  const visit = (node: ts.Node): void => {
    remember(ts.getLeadingCommentRanges(text, node.getFullStart()));
    remember(ts.getTrailingCommentRanges(text, node.getEnd()));
    ts.forEachChild(node, visit);
  };
  visit(source);
  remember(ts.getLeadingCommentRanges(text, source.endOfFileToken.getFullStart()));
  return comments;
}

function findComments(text: string, source: ts.SourceFile): number[] {
  return [...collectCommentRanges(text, source).keys()]
    .filter((position) => !text.startsWith('///', position))
    .filter((position) => !(position === 0 && text.startsWith('#!')))
    .map((position) => source.getLineAndCharacterOfPosition(position).line + 1);
}

function checkFile(path: string): string[] {
  const text = readFileSync(path, 'utf8');
  const kind = path.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.ES2022, true, kind);
  const label = relative(ROOT, path);
  const problems = findComments(text, source).map(
    (line) => `${label}:${line} commentaire interdit`,
  );
  const functions = countFunctions(source);
  if (functions > MAX_FUNCTIONS_PER_FILE) {
    problems.push(`${label} ${functions} fonctions (maximum ${MAX_FUNCTIONS_PER_FILE})`);
  }
  return problems;
}

function checkDirectory(directory: string): string[] {
  const files = sourceFilesOf(directory);
  const label = relative(ROOT, directory);
  const tooMany =
    files.length > MAX_FILES_PER_FOLDER
      ? [`${label} ${files.length} fichiers (maximum ${MAX_FILES_PER_FOLDER})`]
      : [];
  return [...tooMany, ...files.flatMap(checkFile)];
}

function main(): void {
  const directories = resolveRoots().flatMap(walkDirectories);
  const problems = directories.flatMap(checkDirectory);
  for (const problem of problems) process.stderr.write(`${problem}\n`);
  if (problems.length > 0) process.exit(1);
  process.stdout.write(`check:limits OK (${directories.length} dossiers contrôlés)\n`);
}

main();
