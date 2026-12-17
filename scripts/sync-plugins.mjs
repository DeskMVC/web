import { writeFile } from 'node:fs/promises'
import { collectPluginGuides, guidesSnapshot, indexSnapshot, pluginDirectory } from './plugin-guides.mjs'

const repository = 'https://api.github.com/repos/DeskMVC/core'
const requestedRef = process.argv[2] ?? 'main'

async function fetchFile(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(20_000) })
  if (!response.ok) throw new Error(`GitHub returned ${response.status} for ${url}`)
  return response
}

const { sha: revision } = await (
  await fetchFile(`${repository}/commits/${encodeURIComponent(requestedRef)}`)
).json()
const read = async path => (await fetchFile(`https://raw.githubusercontent.com/DeskMVC/core/${revision}/${path}`)).text()
const index = await read(`${pluginDirectory}/plugins.json`)
const plugins = await collectPluginGuides(JSON.parse(index), { read, hasSource: () => true })

await Promise.all([
  writeFile(indexSnapshot, index),
  writeFile(guidesSnapshot, JSON.stringify({ revision, plugins }, null, 2) + '\n'),
])
console.log(`Synced the Core index and ${plugins.length} plugin READMEs from ${revision.slice(0, 12)}.`)
