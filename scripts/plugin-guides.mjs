export const indexSnapshot = new URL('../content/plugin-index.json', import.meta.url)
export const guidesSnapshot = new URL('../content/plugins.json', import.meta.url)
export const pluginDirectory = 'packages/plugins'

export async function collectPluginGuides(index, { read, hasSource }) {
  const plugins = await Promise.all(index.map(async plugin => {
    const name = plugin.package ?? `@deskmvc/${plugin.slug}`
    const slug = name.match(/^@deskmvc\/([a-z\d-]+)$/)?.[1]
    if (!slug) throw new Error(`Invalid Core plugin package: ${name}`)

    const path = `${pluginDirectory}/${slug}`
    const manifest = JSON.parse(await read(`${path}/package.json`))
    if (manifest.name !== name) throw new Error(`Expected ${name} in ${path}/package.json`)

    const markdown = await read(`${path}/README.md`)
    const heading = markdown.match(/^# +(.+)\r?$/m)
    const text = heading?.index === 0 ? markdown.slice(heading[0].length).trim() : markdown.trim()
    const installHeading = /^## +(Install|Installation)[\t ]*\r?$/im.exec(text)
    let installation = ''
    let readme = text
    if (installHeading) {
      const start = installHeading.index + installHeading[0].length
      const after = text.slice(start)
      const next = /^## +/m.exec(after)?.index ?? after.length
      installation = after.slice(0, next).trim()
      readme = [text.slice(0, installHeading.index).trim(), after.slice(next).trim()].filter(Boolean).join('\n\n')
    }
    return {
      slug, name, path,
      version: manifest.version,
      title: heading?.[1].trim() ?? plugin.name,
      description: plugin.description,
      category: plugin.category,
      installation, readme,
      sourceAvailable: hasSource(path),
    }
  }))
  if (!plugins.length || new Set(plugins.map(plugin => plugin.slug)).size !== plugins.length) {
    throw new Error('The Core index must contain at least one plugin and have unique package slugs.')
  }
  return plugins
}
