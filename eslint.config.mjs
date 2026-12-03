import { defineConfig, globalIgnores } from 'eslint/config'
import javascript from '@eslint/js'
import typescript from 'typescript-eslint'
import next from '@next/eslint-plugin-next'

export default defineConfig([
  {
    files: ['**/*.{ts,tsx}'],
    extends: [javascript.configs.recommended, ...typescript.configs.recommended],
    plugins: { '@next/next': next },
    rules: {
      ...next.configs.recommended.rules,
      ...next.configs['core-web-vitals'].rules,
    },
  },
  globalIgnores(['.next/**', 'test-results/**', 'playwright-report/**', 'next-env.d.ts']),
])
