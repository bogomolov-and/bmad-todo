import js from '@eslint/js';
import globals from 'globals';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

/**
 * Flat ESLint config for `apps/web` only (Epic 3 Story 3.5 baseline).
 * jsx-a11y: warn for `anchor-is-valid` — MUI `Button`/`Typography` can look like anchors to the rule.
 */
export default tseslint.config(
  {
    ignores: ['dist/**', '**/coverage/**', '**/*.config.*', '**/vite.config.*'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: globals.browser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    plugins: {
      'react-hooks': reactHooks,
      'jsx-a11y': jsxA11y,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.flatConfigs.recommended.rules,
      /** MUI `Button`/`Typography`; not every control is `<a href>`. */
      'jsx-a11y/anchor-is-valid': 'warn',
    },
    settings: {
      react: { version: '19.0' },
    },
  },
);
