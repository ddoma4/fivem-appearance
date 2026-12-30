import { defineConfig } from 'oxfmt';

export default defineConfig({
  ignorePatterns: ['node_modules/**', 'dist/**'],
  printWidth: 120,
  singleQuote: true,
  useTabs: false,
  tabWidth: 2,
  semi: true,
  bracketSpacing: true,
  trailingComma: 'es5',
});
