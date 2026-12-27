import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import semver from 'semver'
import { id } from '../src/client.js'
import { name as row } from '../src/index.js'

import {
  check,
  cordisRange,
  hostRange,
  loadData,
  matrix,
  validate,
} from '../scripts/sync-compatibility.mjs'

// `compatibility.json` is the single source of truth for the compatibility
// claims, and `scripts/sync-compatibility.mjs` is the only thing that writes
// them. The strings used to be hand-edited in five places and were got wrong
// twice, silently — npm only warns and the plugin still runs — so the gate is a
// fixed-point test: applying the generator to a correct file must reproduce it
// byte for byte.
//
// The two lists mean different things. `lines`/`cordis` are the span the seam
// mechanism covers (best effort, kept wide); `verifiedReleases` is the store
// matrix (the narrower set actually tested). Verify additions to the second
// list first and record them in CHANGELOG.md.

test('compatibility.json satisfies its own invariants', () => {
  validate(loadData())
})

test('workspace, package, client and localized metadata describe the same fork', () => {
  const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
  const pkg = JSON.parse(read('../package.json'))
  const workspace = JSON.parse(read('../../../package.json'))
  assert.equal(pkg.name, '@rourowong/dsh-tavily')
  assert.equal(id, pkg.name)
  assert.equal(workspace.version, pkg.version)
  assert.equal(workspace.dependencies[pkg.name], 'file:packages/dsh-tavily')
  for (const manifest of [pkg, workspace]) {
    assert.equal(manifest.engines.dsh, hostRange(loadData()))
    assert.equal(manifest.private, true)
  }
  const patch = read('../' + pkg.dsh.bundle.patch)
  assert.equal(patch, read('../../../' + workspace.dsh.bundle.patch))
  assert.ok(patch.includes(`id: ${row}\n`) && patch.includes(`name: '${pkg.name}'`))
  for (const lang of ['en', 'zh']) {
    const localePath = pkg.exports['./locale/*.json'].replace('*', lang)
    const { meta } = JSON.parse(read('../' + localePath))
    assert.equal(meta.title, lang === 'zh' ? 'Tavily 搜索' : 'Tavily search')
    assert.ok(meta.description.includes('+ Add key'))
  }
  assert.match(read('../' + pkg.exports['./icon']), /^<svg /)
})

test('the manifests and READMEs match compatibility.json', () => {
  const drifted = check()
  assert.deepEqual(drifted, [],
    'run: node packages/dsh-tavily/scripts/sync-compatibility.mjs --write\nout of sync: ' + drifted.join(', '))
})

test('each declared line is exactly one caret comparator', () => {
  const data = loadData()
  assert.equal(hostRange(data), data.lines.map((value) => '^' + value).join(' || '))
  assert.equal(cordisRange(data), data.cordis.map((value) => '^' + value).join(' || '))
})

test('every verified release is accepted by the declared range', () => {
  const data = loadData()
  const range = hostRange(data)
  for (const release of data.verifiedReleases) {
    assert.ok(semver.satisfies(release, range), release + ' is not accepted by "' + range + '"')
  }
})

test('the store matrix is exactly the verified release list', () => {
  const data = loadData()
  assert.deepEqual(Object.keys(matrix(data)), data.verifiedReleases)
  for (const value of Object.values(matrix(data))) assert.equal(value, 'compatible')
})

// Dropping a comparator is a BREAKING change for anyone still on that line, and
// it is the kind of edit that used to slip through silently. Retiring a line is
// deliberate: delete it here in the same commit that explains why.
// Hosts on 0.1/0.2 should keep using the original plugin.
const BASELINE_LINES = ['0.3.0-rc.1', '0.4.0-rc.1']

test('the DSH gate admits both RCs and stable releases but not earlier alphas or the next minor', () => {
  const range = hostRange(loadData())
  for (const version of [...BASELINE_LINES, '0.3.0', '0.4.0']) {
    assert.equal(semver.satisfies(version, range, { includePrerelease: true }), true, version)
  }
  for (const version of ['0.2.3-alpha.4', '0.3.0-alpha.1', '0.4.0-alpha.3', '0.5.0-alpha.1', '0.5.0']) {
    assert.equal(semver.satisfies(version, range, { includePrerelease: true }), false, version)
  }
})

test('the declared span never shrinks silently', () => {
  const data = loadData()
  const missing = BASELINE_LINES.filter((line) => data.lines.includes(line) === false)
  assert.deepEqual(missing, [],
    'these lines disappeared from compatibility.json "lines": ' + missing.join(', ')
    + ' — retiring a host line is a breaking change and must be deliberate')
})
