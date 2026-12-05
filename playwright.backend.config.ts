import { defineConfig, devices } from '@playwright/test'
import { existsSync } from 'node:fs'
if (existsSync('.env.local')) process.loadEnvFile('.env.local')
if (existsSync('.env.admin.local')) process.loadEnvFile('.env.admin.local')
if (existsSync('.env.viewer.local')) process.loadEnvFile('.env.viewer.local')
if (process.env.NEON_BRANCH !== 'dev-cafe-backend') throw new Error('Backend tests require the isolated dev-cafe-backend branch')
export default defineConfig({
  testDir: './tests/backend', workers: 1, retries: 0, timeout: 90_000, reporter: 'list',
  use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:3189', trace: 'off' },
  webServer: {
    command: 'pnpm build && pnpm start --hostname localhost --port 3189',
    url: 'http://localhost:3189', timeout: 120_000, reuseExistingServer: false,
    env: { CAFE_DATA_MODE: 'live', RESERVATION_CAPACITY: '2' },
  },
})
