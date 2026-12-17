import { execFileSync } from 'node:child_process'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { collectPluginGuides, guidesSnapshot, indexSnapshot, pluginDirectory } from './plugin-guides.mjs'

const core = new URL('../../core/', import.meta.url)
const read = path => readFile(new URL(path, core), 'utf8')
const source = `${pluginDirectory}/plugins.json`

let index
try {
  index = await read(source)
} catch (error) {
  if (error.code !== 'ENOENT') throw error
  await Promise.all([readFile(indexSnapshot), readFile(guidesSnapshot)])
  console.log('Using the checked-in Core plugin index and README snapshots.')
  process.exit(0)
}

const git = (...args) => execFileSync('git', ['-C', fileURLToPath(core), ...args], {
  encoding: 'utf8',
  stdio: ['ignore', 'pipe', 'ignore'],
})

let revision = 'main'
let tracked = new Set()
try {
  revision = git('rev-parse', 'HEAD').trim()
  tracked = new Set(git('ls-tree', '-r', '--name-only', revision, '--', pluginDirectory).trim().split('\n'))
} catch {
  // A Core source archive can supply READMEs without a Git checkout.
}

const plugins = await collectPluginGuides(JSON.parse(index), {
  read,
  hasSource: path => tracked.has(`${path}/package.json`),
})
await Promise.all([
  writeFile(indexSnapshot, index),
  writeFile(guidesSnapshot, JSON.stringify({ revision, plugins }, null, 2) + '\n'),
])
console.log(`Synced the local Core index and ${plugins.length} plugin READMEs.`)
