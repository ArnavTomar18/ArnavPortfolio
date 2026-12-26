module.exports = {
  root: true,
  env: { browser: true, es2022: true },
  parserOptions: { ecmaVersion: 'latest', sourceType: 'module' },
  settings: { react: { version: '18.3' } },
  extends: ['eslint:recommended', 'plugin:react/recommended', 'plugin:react/jsx-runtime', 'plugin:react-hooks/recommended'],
  ignorePatterns: ['dist', 'vite.config.js'],
  rules: { 'react/prop-types': 'off', 'react/no-unknown-property': 'off', 'react/no-unescaped-entities': 'off', 'no-empty': ['error', { allowEmptyCatch: true }] },
};
