import { config as defaultConfig } from '@epic-web/config/eslint'
import i18next from 'eslint-plugin-i18next'

/** @type {import("eslint").Linter.Config[]} */
export default [
  ...defaultConfig,
  {
    rules: {
      'no-console': 'error',
      'no-unused-vars': 'error',
    },
  },
  { ignores: ['**/.react-router/**'] },
  i18next.configs['flat/recommended'],
]
