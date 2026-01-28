module.exports = {
  'src/**/*.{js,jsx,ts,tsx}': [
    'prettier --write',
    'eslint --fix',
    'eslint',
  ],
  'cypress/**/*.{js,jsx,ts,tsx}': [
    'prettier --write',
    'eslint --fix',
    'eslint',
  ],
  '**/*.{css,scss}': [
    'prettier --write',
    'stylelint --fix',
    'stylelint',
  ],
};