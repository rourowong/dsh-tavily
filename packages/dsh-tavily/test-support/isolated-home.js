import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// Never read a developer's profile or carry a strategy over from another test.
// Cleanup targets only the directory created here, not a mutable env variable.
export function isolatedHome(t) {
  const before = process.env.DSH_HOME
  const home = mkdtempSync(join(tmpdir(), 'dsh-tavily-test-'))
  process.env.DSH_HOME = home
  t.after(() => {
    if (before === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = before
    rmSync(home, { recursive: true, force: true })
  })
}
