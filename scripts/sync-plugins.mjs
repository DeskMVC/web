import { writeFile } from 'node:fs/promises'

const repository = 'https://api.github.com/repos/DeskMVC/core'
const directory = 'packages/plugins/'
const requestedRef = process.argv[2] ?? 'main'

async function fetchFile(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(20_000) })
  if (!response.ok) throw new Error(`GitHub returned ${response.status} for ${url}`)
  return response
}

function categoryFor(slug) {
  if (slug.startsWith('db-')) return 'Databases'
  if (slug.startsWith('firebase-') || slug === 'openai') return 'Cloud services'
  if (slug === 'workspace') return 'File storage'
  return 'Other'
}

const { sha: revision, commit } = await (
  await fetchFile(`${repository}/commits/${encodeURIComponent(requestedRef)}`)
).json()
const { tree, truncated } = await (
  await fetchFile(`${repository}/git/trees/${commit.tree.sha}?recursive=1`)
).json()
if (truncated) throw new Error('The Core file list is incomplete.')

const files = new Set(tree.filter(item => item.type === 'blob' && item.path.startsWith(directory)).map(item => item.path))
const rawRoot = `https://raw.githubusercontent.com/DeskMVC/core/${revision}`

const entries = await Promise.all([...files].filter(file => file.endsWith('/package.json')).map(async file => {
  const manifest = await (await fetchFile(`${rawRoot}/${file}`)).json()
  if (!manifest.name?.startsWith('@deskmvc/')) return null

  const path = file.slice(0, -'/package.json'.length)
  const slug = manifest.name.slice('@deskmvc/'.length)
  const readmeFile = `${path}/README.md`
  const readme = files.has(readmeFile) ? await (await fetchFile(`${rawRoot}/${readmeFile}`)).text() : ''
  const title = readme.match(/^# +(.+)\r?$/m)?.[1].trim() ?? slug
  const description = readme
    .replace(/^# +[^\n]*\n?/, '')
    .trim()
    .split(/\r?\n[\t ]*\r?\n/, 1)[0]
    .replace(/\s+/g, ' ')
  const usageSection = readme.split(/^## +(?:Use|Usage|Basic usage)[\t ]*\r?$/im, 2)[1]?.split(/^## +/m, 1)[0] ?? ''
  const install = readme.match(/^```(?:sh|bash|shell)[\t ]*\r?\n([\s\S]*?)^```/m)?.[1].trim() ?? ''
  const usage = usageSection.match(/^```(?:ts|typescript)[\t ]*\r?\n([\s\S]*?)^```/m)?.[1].trim() ?? ''
  const setup = usageSection.trim().split(/^\s*```/m, 1)[0].trim()
  return {
    slug, name: manifest.name, version: manifest.version, path, title,
    description: manifest.description ?? description,
    category: categoryFor(slug), install, setup, usage, readme,
  }
}))

const plugins = entries.filter(Boolean).sort((left, right) => left.title.localeCompare(right.title, 'en'))
if (!plugins.length) throw new Error('No DeskMVC plugins were found.')
if (new Set(plugins.map(plugin => plugin.slug)).size !== plugins.length) {
  throw new Error('Plugin slugs must be unique.')
}
await writeFile(
  new URL('../content/plugins.json', import.meta.url),
  JSON.stringify({ revision, plugins }, null, 2) + '\n',
)
console.log(`Synced ${plugins.length} plugins from Core ${revision.slice(0, 12)}.`)
