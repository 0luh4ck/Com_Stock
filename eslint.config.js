import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import tseslint from 'typescript-eslint';

const limitedFiles = [
  'apps/*/src/**/*.{ts,tsx}',
  'apps/*/tests/**/*.{ts,tsx}',
  'packages/*/src/**/*.{ts,tsx}',
  'packages/*/tests/**/*.{ts,tsx}',
];

const generatedFiles = ['apps/web/src/components/ui/**', '**/generated/**'];

const layerImports = (layers) => ({
  'no-restricted-imports': [
    'error',
    {
      patterns: layers.map((layer) => ({
        group: [layer],
        message: `Dépendance interdite : ${layer}`,
      })),
    },
  ],
});

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/coverage/**',
      'do_not_push/**',
      ...generatedFiles,
    ],
  },
  { linterOptions: { noInlineConfig: true, reportUnusedDisableDirectives: 'error' } },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  {
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/consistent-type-assertions': ['error', { assertionStyle: 'never' }],
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      'no-console': 'error',
      'no-eval': 'error',
      'no-new-func': 'error',
      'no-restricted-syntax': [
        'error',
        { selector: 'ExportDefaultDeclaration', message: 'Exports nommés uniquement' },
      ],
    },
  },
  {
    files: limitedFiles,
    rules: {
      'max-lines': ['error', { max: 100, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': ['error', { max: 20, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    files: ['apps/api/src/presentation/**/*.ts'],
    rules: { '@typescript-eslint/require-await': 'off' },
  },
  {
    files: ['apps/api/src/domain/**/*.ts'],
    rules: layerImports([
      'fastify',
      'fastify/*',
      '@fastify/*',
      '@prisma/*',
      'node:*',
      '**/application/**',
      '**/infrastructure/**',
      '**/presentation/**',
    ]),
  },
  {
    files: ['apps/api/src/application/**/*.ts'],
    rules: layerImports([
      'fastify',
      'fastify/*',
      '@fastify/*',
      '@prisma/*',
      '**/infrastructure/**',
      '**/presentation/**',
    ]),
  },
  {
    files: ['apps/api/src/infrastructure/**/*.ts'],
    rules: layerImports(['fastify', 'fastify/*', '@fastify/*', '**/presentation/**']),
  },
  {
    files: ['*.config.ts', '*.config.js', 'apps/*/*.config.ts', 'packages/*/*.config.ts'],
    rules: { 'no-restricted-syntax': 'off' },
  },
  { files: ['**/*.js'], ...tseslint.configs.disableTypeChecked },
  prettier,
);
