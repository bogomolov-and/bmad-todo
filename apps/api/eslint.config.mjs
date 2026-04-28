import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/** Flat ESLint for `apps/api` (Node + TypeScript). Vitest globals included for `*.spec.ts` under `src/`. */
export default tseslint.config(
  {
    ignores: ['dist/**', '**/coverage/**', '**/*.config.*', '**/vite.config.*'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.ts'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        ...globals.node,
        ...globals.vitest,
      },
    },
  },
);
