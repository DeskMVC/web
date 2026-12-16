import { readdir, readFile, writeFile } from 'node:fs/promises'
import { relative, resolve, sep } from 'node:path'

const checkout = process.argv[2]
if (!checkout) {
  console.error('Usage: npm run sync:docs -- /path/to/desk-mvc')
  process.exit(1)
}

const root = resolve(checkout)
const packages = []

async function readOptional(path) {
  try {
    return await readFile(path, 'utf8')
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    return null
  }
}

async function collect(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const manifest = entries.find(entry => entry.isFile() && entry.name === 'package.json')
  if (manifest) {
    const { name, version, description, exports, bin } = JSON.parse(
      await readFile(resolve(directory, manifest.name), 'utf8'),
    )
    if (name?.startsWith('@deskmvc/')) {
      packages.push({
        name,
        version,
        description,
        exports,
        bin,
        path: relative(root, directory).split(sep).join('/'),
        readme: await readOptional(resolve(directory, 'README.md')),
      })
    }
    return
  }

  for (const entry of entries) {
    if (entry.isDirectory() && entry.name !== 'node_modules' && !entry.name.startsWith('.')) {
      await collect(resolve(directory, entry.name))
    }
  }
}

await collect(resolve(root, 'packages'))
if (!packages.length) throw new Error('No DeskMVC packages found')

packages.sort((left, right) => left.name.localeCompare(right.name, 'en'))
await writeFile(
  new URL('../content/packages.json', import.meta.url),
  JSON.stringify(packages, null, 2) + '\n',
)
console.log(`Synced ${packages.length} DeskMVC packages`)

const registry = await readOptional(resolve(root, 'packages/ui/registry.json'))
if (registry) {
  await writeFile(new URL('../content/ui-registry.json', import.meta.url), registry)
  console.log('Synced the DeskMVC UI component registry')
}
