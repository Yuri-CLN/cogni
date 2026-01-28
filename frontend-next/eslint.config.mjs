import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import globals from 'globals';
import pluginReact from 'eslint-plugin-react';
import pluginReactHooks from 'eslint-plugin-react-hooks';
import pluginImport from 'eslint-plugin-import';
import pluginUnusedImports from 'eslint-plugin-unused-imports';
import prettierConfig from 'eslint-config-prettier';

const LINT_STAGE = Number(process.env.LINT_STAGE ?? '0');

const strictTypingRules = {
  '@typescript-eslint/no-explicit-any': 'error',
  '@typescript-eslint/no-unsafe-member-access': 'error',
  '@typescript-eslint/no-unsafe-assignment': 'error',
  '@typescript-eslint/no-unsafe-argument': 'error',
  '@typescript-eslint/no-unsafe-call': 'error',
  '@typescript-eslint/no-unsafe-return': 'error',
  '@typescript-eslint/restrict-template-expressions': 'error',
  '@typescript-eslint/no-unnecessary-type-assertion': 'error',
  '@typescript-eslint/no-redundant-type-constituents': 'error',
};

const stage0RelaxedTypingRules = {
  '@typescript-eslint/no-explicit-any': 'off',
  '@typescript-eslint/no-unsafe-member-access': 'off',
  '@typescript-eslint/no-unsafe-assignment': 'off',
  '@typescript-eslint/no-unsafe-argument': 'off',
  '@typescript-eslint/no-unsafe-call': 'off',
  '@typescript-eslint/no-unsafe-return': 'off',
  '@typescript-eslint/restrict-template-expressions': 'off',
  '@typescript-eslint/no-unnecessary-type-assertion': 'warn',
  '@typescript-eslint/no-redundant-type-constituents': 'warn',
};

export default [
  {
    ignores: [
      'cypress/**',
      'cypress.config.*',
      'eslint.config.*',
      '*.config.{js,cjs,mjs,ts}',
      'lint-staged.config.*',
      'stylelint.config.*',
      'node_modules/**',
      '.next/**',
      '*.min.js',
      '*.min.css',
      'dist/**',
      'build/**',
      '**/*.d.ts',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.browser, ...globals.node },
      parserOptions: {
        project: ['./tsconfig.json'],
        tsconfigRootDir: process.cwd(),
      },
    },
    plugins: {
      react: pluginReact,
      'react-hooks': pluginReactHooks,
      import: pluginImport,
      'unused-imports': pluginUnusedImports,
    },
    rules: {
      semi: ['error', 'always'],
      quotes: ['error', 'single'],
      'no-multiple-empty-lines': ['error', { max: 2, maxEOF: 1 }],
      'eol-last': ['error', 'always'],
      'react/react-in-jsx-scope': 'off',
      'react/jsx-uses-react': 'off',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        {
          vars: 'all',
          varsIgnorePattern: '^_',
          args: 'after-used',
          argsIgnorePattern: '^_',
          ignoreRestSiblings: true,
        },
      ],
      '@typescript-eslint/no-floating-promises': 'off',
      '@typescript-eslint/no-throw-literal': 'off',
      '@typescript-eslint/no-useless-catch': 'off',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'import/no-unresolved': 'error',
      'import/order': ['warn', { alphabetize: { order: 'asc' } }],
      'unused-imports/no-unused-imports': 'error',
      'unused-imports/no-unused-vars': [
        'warn',
        {
          vars: 'all',
          varsIgnorePattern: '^_',
          args: 'after-used',
          argsIgnorePattern: '^_',
        },
      ],

      // Baseline (all stages): reduce noise from typing rules.
      // Each stage re-enables strict typing in targeted directories via overrides below.
      ...stage0RelaxedTypingRules,
    },
    settings: {
      react: { version: 'detect' },
      'import/resolver': {
        typescript: true,
        node: true,
      },
    },
  },

  // Mocks: keep linting lightweight. We don't want type-safety rules to block progress here.
  {
    files: ['src/services/mock/**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/restrict-template-expressions': 'off',
      '@typescript-eslint/only-throw-error': 'off',
      '@typescript-eslint/require-await': 'off',
      'no-useless-catch': 'off',
    },
  },

  // Stage 1+: enable strict typing in services first.
  ...(LINT_STAGE >= 1
    ? [
        {
          files: ['src/services/**/*.{ts,tsx}'],
          ignores: ['src/services/mock/**/*.{ts,tsx}'],
          rules: strictTypingRules,
        },
      ]
    : []),

  // Stage 2+: enable strict typing in shared UI/components.
  ...(LINT_STAGE >= 2
    ? [
        {
          files: ['src/components/**/*.{ts,tsx}', 'src/context/**/*.{ts,tsx}'],
          rules: strictTypingRules,
        },
      ]
    : []),

  // Stage 3+: enable strict typing in app routes/pages.
  ...(LINT_STAGE >= 3
    ? [
        {
          files: ['src/app/**/*.{ts,tsx}'],
          rules: strictTypingRules,
        },
      ]
    : []),

  prettierConfig,
];
