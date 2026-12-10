// ESLint flat config, adapted from TkachukRR/project-template.
// prefer-standalone, prefer-on-push and prefer-inject stay off until the
// NgModule and zone.js code is migrated (follow-up PR).
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import angularPlugin from '@angular-eslint/eslint-plugin';
import angularTemplateParser from '@angular-eslint/template-parser';
import angularTemplatePlugin from '@angular-eslint/eslint-plugin-template';
import prettierConfig from 'eslint-config-prettier';

const angularRules = {
  '@angular-eslint/directive-selector': [
    'error',
    { type: 'attribute', prefix: 'app', style: 'camelCase' },
  ],
  '@angular-eslint/component-selector': [
    'error',
    { type: 'element', prefix: 'app', style: 'kebab-case' },
  ],
  '@angular-eslint/component-class-suffix': 'error',
  '@angular-eslint/contextual-decorator': 'error',
  '@angular-eslint/contextual-lifecycle': 'error',
  '@angular-eslint/directive-class-suffix': 'error',
  '@angular-eslint/no-async-lifecycle-method': 'error',
  '@angular-eslint/no-duplicates-in-metadata-arrays': 'error',
  '@angular-eslint/no-empty-lifecycle-method': 'error',
  '@angular-eslint/no-input-rename': 'error',
  '@angular-eslint/no-inputs-metadata-property': 'error',
  '@angular-eslint/no-lifecycle-call': 'error',
  '@angular-eslint/no-output-native': 'error',
  '@angular-eslint/no-output-on-prefix': 'error',
  '@angular-eslint/no-output-rename': 'error',
  '@angular-eslint/no-outputs-metadata-property': 'error',
  '@angular-eslint/prefer-inject': 'off',
  '@angular-eslint/prefer-on-push-component-change-detection': 'off',
  '@angular-eslint/prefer-standalone': 'off',
  '@angular-eslint/relative-url-prefix': 'error',
  '@angular-eslint/sort-keys-in-type-decorator': 'error',
  '@angular-eslint/use-component-view-encapsulation': 'error',
  '@angular-eslint/use-lifecycle-interface': 'error',
  // Templates in .html and styles in .scss files.
  '@angular-eslint/component-max-inline-declarations': [
    'error',
    { template: 0, styles: 0, animations: 0 },
  ],
};

const templateRules = {
  '@angular-eslint/template/alt-text': 'error',
  '@angular-eslint/template/button-has-type': 'error',
  '@angular-eslint/template/label-has-associated-control': 'error',
  '@angular-eslint/template/no-autofocus': 'error',
  '@angular-eslint/template/no-duplicate-attributes': 'error',
  '@angular-eslint/template/no-positive-tabindex': 'error',
  '@angular-eslint/template/valid-aria': 'error',
};

export default tseslint.config(
  {
    ignores: ['.angular/**', 'coverage/**', 'dist/**', 'node_modules/**', '**/*.d.ts'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  prettierConfig,
  {
    files: ['src/**/*.ts'],
    plugins: { '@angular-eslint': angularPlugin },
    languageOptions: { parser: tseslint.parser },
    rules: angularRules,
  },
  {
    // Test hosts are small inline components.
    files: ['src/**/*.spec.ts'],
    rules: { '@angular-eslint/component-max-inline-declarations': 'off' },
  },
  {
    files: ['src/**/*.html'],
    languageOptions: { parser: angularTemplateParser },
    plugins: { '@angular-eslint/template': angularTemplatePlugin },
    rules: templateRules,
  }
);
