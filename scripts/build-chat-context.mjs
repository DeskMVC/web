import { createHash } from 'node:crypto'
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { load } from 'cheerio'
import TurndownService from 'turndown'
import { gfm } from 'turndown-plugin-gfm'
import { markdownPath, siteOrigin } from '../site.config.mjs'
import { guidesSnapshot, indexSnapshot } from './plugin-guides.mjs'

const markdownOptions = { headingStyle: 'atx', codeBlockStyle: 'fenced' }
const markdown = new TurndownService(markdownOptions).use(gfm)
const anthologyMarkdown = new TurndownService(markdownOptions).use(gfm)
anthologyMarkdown.addRule('pageHeading', {
  filter: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
  replacement(content, node) {
    const level = Math.min(Number(node.nodeName[1]) + 1, 6)
    return `\n\n${'#'.repeat(level)} ${content.trim()}\n\n`
  },
})

function pageMarkdown($, canonical) {
  const main = $('main').clone()
  main.find('nav, svg, script, style, button, form, .beta-notice, [hidden], [role="status"]').remove()
  main.find('h1').first().remove()
  main.find('a[href], img[src]').each((_, element) => {
    const attribute = element.name === 'a' ? 'href' : 'src'
    const value = $(element).attr(attribute)
    if (value) $(element).attr(attribute, new URL(value, canonical).href)
  })
  const html = main.html() ?? ''
  return { companionBody: markdown.turndown(html).trim(), fullText: anthologyMarkdown.turndown(html).trim() }
}

function pageText($, main) {
  main.find('nav, aside, svg, script, style, button, [role="status"]').remove()
  main.find('pre').each((_, element) => {
    $(element).before('\n```\n').after('\n```\n')
  })
  main.find('li').prepend('\n- ')
  main.find('h1, h2, h3, h4, h5, h6, p, li, tr, section, div, blockquote, br').after('\n')
  main.find('td, th').after(' | ')
  return main.text().replace(/\n{3,}/g, '\n\n').trim()
}

const quoteXml = value => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const quoteMarkdown = value => value.replace(/[\\\[\]]/g, '\\$&')

async function publishPluginContext(output, paths) {
  const [index, { plugins }] = await Promise.all([indexSnapshot, guidesSnapshot]
    .map(async file => JSON.parse(await readFile(file, 'utf8'))))
  const byPackage = new Map(index.map(entry => [entry.package ?? `@deskmvc/${entry.slug}`, entry]))
  const entries = plugins.flatMap(plugin => {
    const path = `/plugins/${plugin.slug}`
    if (!paths.has(path)) return []
    const entry = byPackage.get(plugin.name)
    return [{
      path,
      slug: entry?.slug ?? plugin.slug,
      name: entry?.name ?? plugin.title,
      packageName: plugin.name,
      version: plugin.version,
      description: entry?.description ?? plugin.description,
      category: entry?.category ?? plugin.category,
      status: entry?.status ?? 'public',
      tags: entry?.tags ?? [],
      libraries: entry?.libraries ?? [],
      testCount: entry?.testCount,
      coverage: entry?.coverage,
    }]
  })
  await writeFile(join(output, 'plugins.json'), JSON.stringify(entries, null, 2) + '\n')
}

export async function publishSiteIndexes(directory) {
  const root = fileURLToPath(directory)
  const files = (await readdir(root, { recursive: true })).filter(file => file.endsWith('.html')).sort()
  const pages = []
  for (const file of files) {
    const $ = load(await readFile(join(root, file), 'utf8'))
    if ($('meta[http-equiv="refresh"]').length ||
        $('meta[name="robots"], meta[name="googlebot"], meta[name="bingbot"]')
          .toArray().some(tag => /(?:^|[\s,])(?:noindex|none)(?:$|[\s,])/i.test($(tag).attr('content') ?? ''))) continue
    const canonical = $('link[rel="canonical"]').attr('href')
    if (!canonical) continue
    const path = file === 'index.html' ? '/' : '/' + file.slice(0, -5).split(sep).join('/')
    const title = path === '/' ? 'DeskMVC' : $('main h1').first().text().trim() || $('title').text().replace(/ \| DeskMVC$/, '')
    const description = $('meta[name="description"]').attr('content')
    if (new URL(canonical).origin !== siteOrigin) throw new Error(`Unexpected canonical host for ${path}: ${canonical}`)
    const text = new URL(canonical).pathname === path ? pageMarkdown($, canonical) : undefined
    const content = pageText($, $('main'))
    if (!title || !description || !content) throw new Error(`Missing page metadata or content for ${path}`)
    pages.push({ path, title, description, content, canonical, ...text })
  }

  const home = pages.find(page => page.path === '/')
  if (!home) throw new Error('Missing DeskMVC home page')
  const canonicalPages = pages.filter(page => new URL(page.canonical).pathname === page.path)
  const companions = canonicalPages.map(({ path, title, canonical, companionBody }) =>
    writeFile(join(root, markdownPath(path).slice(1)),
      [`# ${quoteMarkdown(title)}`, '', `Source: <${canonical}>`, '', companionBody, ''].join('\n')),
  )
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...canonicalPages.map(({ canonical }) => `  <url><loc>${quoteXml(canonical)}</loc></url>`),
    '</urlset>',
  ].join('\n')
  const introduction = ['# DeskMVC', '', `> ${home.description}`]
  const llms = [...introduction, '', `[Complete documentation and examples](${siteOrigin}/llms-full.txt) are available as a single Markdown document.`]
  const sections = [
    ['Start here', path => path === '/' || path === '/docs'],
    ['Documentation', path => path.startsWith('/docs/') && !path.startsWith('/docs/components/')],
    ['React component reference', path => path.startsWith('/docs/components/')],
    ['Plugins', path => path.startsWith('/plugins')],
    ['Examples', path => path.startsWith('/examples')],
    ['Team', path => path.startsWith('/team')],
    ['Blog', path => path.startsWith('/blog')],
  ]
  const remaining = new Set([home, ...canonicalPages])
  const full = [...introduction, '', `[Browse the document index](${siteOrigin}/llms.txt).`]
  for (const [heading, match] of [...sections, ['Optional', () => true]]) {
    llms.push('', `## ${heading}`, '')
    for (const page of remaining) {
      if (!match(page.path)) continue
      const { path, title, description, canonical, fullText } = page
      llms.push(`- [${quoteMarkdown(title)}](${siteOrigin}${markdownPath(path)}): ${description}`)
      full.push('', '---', '', `## ${quoteMarkdown(title)}`, '', `Source: <${canonical}>`, '', fullText)
      remaining.delete(page)
    }
  }
  llms.push('', `- [Website license text](${siteOrigin}/license.txt)`)
  await Promise.all([
    ...companions,
    writeFile(join(root, 'sitemap.xml'), xml + '\n'),
    writeFile(join(root, 'llms.txt'), llms.join('\n') + '\n'),
    writeFile(join(root, 'llms-full.txt'), full.join('\n') + '\n'),
  ])

  pages.push({
    path: '/license.txt',
    title: 'Website license',
    description: 'The full license text for the DeskMVC website.',
    content: await readFile(join(root, 'license.txt'), 'utf8'),
  })
  const output = join(root, 'chat-context')
  await rm(output, { recursive: true, force: true })
  await mkdir(join(output, 'pages'), { recursive: true })
  const sitemap = await Promise.all(pages.map(async ({ path, title, description, content }) => {
    const snapshot = JSON.stringify({ path, title, description, content })
    const file = createHash('sha256').update(snapshot).digest('hex') + '.json'
    await writeFile(join(output, 'pages', file), snapshot)
    return { path, title, description, file }
  }))
  await writeFile(join(output, 'sitemap.json'), JSON.stringify(sitemap, null, 2) + '\n')
  await publishPluginContext(output, new Set(sitemap.map(page => page.path)))
  return sitemap.length
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const count = await publishSiteIndexes(new URL('../dist/', import.meta.url))
  console.log(`Published discovery files and chat context for ${count} pages.`)
}
