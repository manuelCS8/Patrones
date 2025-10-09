module.exports = {
  env: {
    browser: true,
    es2021: true,
    node: true,
    jest: true
  },
  extends: [
    'react-app',
    'react-app/jest',
    'eslint:recommended'
  ],
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    ecmaFeatures: {
      jsx: true
    }
  },
  rules: {
    // Reglas de React
    'react/prop-types': 'off',
    'react/react-in-jsx-scope': 'off',
    
    // Reglas de estilo
    'indent': ['error', 2],
    'linebreak-style': ['error', 'unix'],
    'quotes': ['error', 'single'],
    'semi': ['error', 'always'],
    
    // Reglas de buenas prácticas
    'no-unused-vars': ['error', { 'argsIgnorePattern': '^_' }],
    'no-console': 'warn',
    'no-debugger': 'error',
    'no-var': 'error',
    'prefer-const': 'error'
  },
  overrides: [
    {
      files: ['**/*.test.js', '**/*.test.jsx', '**/setupTests.js'],
      env: {
        jest: true
      },
      rules: {
        'no-console': 'off',
        'no-unused-vars': 'off'
      }
    }
  ]
};
