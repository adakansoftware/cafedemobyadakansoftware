import { spawnSync } from 'node:child_process'
const cli = process.env.npm_execpath
if (!cli) throw new Error('Run with pnpm check')
for (const script of ['lint', 'typecheck', 'test:unit', 'build', 'test:e2e']) {
  const result = spawnSync(process.execPath, [cli, 'run', script], { stdio: 'inherit', env: { ...process.env, CAFE_DATA_MODE: 'fixture' } })
  if (result.status !== 0) process.exit(result.status ?? 1)
}
