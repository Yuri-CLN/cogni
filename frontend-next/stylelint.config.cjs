module.exports = {
  extends: [
    'stylelint-config-standard',
    'stylelint-config-standard-scss'
  ],
  plugins: ['stylelint-scss'],
  customSyntax: 'postcss-scss',
  ignoreFiles: [
    '**/*.min.css',
    '**/node_modules/**',
    '**/.next/**',
    '**/dist/**',
    '**/build/**'
  ],
  rules: {
    'no-empty-source': null,
    'color-hex-length': 'short',
    'selector-class-pattern': null,
    'scss/dollar-variable-pattern': null,
    'scss/load-no-partial-leading-underscore': null,
    'selector-pseudo-class-no-unknown': [
      true,
      {
        ignorePseudoClasses: ['global']
      }
    ],
    'property-no-unknown': [
      true,
      {
        ignoreProperties: ['cellpadding']
      }
    ]
  },
  overrides: [
    {
      files: ['**/*.module.css', '**/*.module.scss'],
      rules: {
        'selector-pseudo-class-no-unknown': [
          true,
          {
            ignorePseudoClasses: ['global']
          }
        ]
      }
  }
  ]
}
