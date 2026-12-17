export const MAX_BOM_DEPTH = 5;

export type BomViolation = 'SELF_REFERENCE' | 'DUPLICATE_COMPONENT' | 'CYCLE' | 'TOO_DEEP';

export type BomGraph = ReadonlyMap<string, readonly string[]>;

function walk(
  node: string,
  graph: BomGraph,
  context: { readonly kitId: string; readonly path: ReadonlySet<string>; readonly depth: number },
): BomViolation | null {
  if (node === context.kitId || context.path.has(node)) return 'CYCLE';
  if (context.depth > MAX_BOM_DEPTH) return 'TOO_DEEP';
  const path = new Set(context.path).add(node);
  for (const child of graph.get(node) ?? []) {
    const violation = walk(child, graph, { kitId: context.kitId, path, depth: context.depth + 1 });
    if (violation !== null) return violation;
  }
  return null;
}

export function findBomViolation(
  kitId: string,
  components: readonly string[],
  graph: BomGraph,
): BomViolation | null {
  if (components.includes(kitId)) return 'SELF_REFERENCE';
  if (new Set(components).size !== components.length) return 'DUPLICATE_COMPONENT';
  for (const component of components) {
    const violation = walk(component, graph, { kitId, path: new Set(), depth: 1 });
    if (violation !== null) return violation;
  }
  return null;
}
