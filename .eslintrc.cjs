module.exports = {
  root: true,
  env: { browser: true, es2020: true },
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'plugin:react/jsx-runtime',
    'plugin:react-hooks/recommended',
  ],
  ignorePatterns: ['dist', '.ssr', 'node_modules', '.eslintrc.cjs'],
  parserOptions: { ecmaVersion: 'latest', sourceType: 'module' },
  settings: { react: { version: '18.2' } },
  plugins: ['react-refresh'],
  rules: {
    'react-refresh/only-export-components': [
      'warn',
      { allowConstantExport: true },
    ],
    // This project is plain JS and documents props with JSDoc instead of the
    // `prop-types` package (which is not a dependency). Keeping the rule on
    // would only produce noise, so it is scoped off deliberately.
    'react/prop-types': 'off',
  },
  overrides: [
    {
      // react-three-fiber components receive three.js properties (args,
      // wireframe, depthWrite, ...) that the DOM-oriented rule does not know.
      files: ['src/components/Hero/HeroCanvas.jsx', 'src/shaders/**/*.js'],
      rules: { 'react/no-unknown-property': 'off' },
    },
    {
      files: ['*.config.js', 'scripts/**/*.mjs'],
      env: { node: true },
    },
  ],
}
