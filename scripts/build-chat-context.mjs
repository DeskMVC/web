import { createHash } from 'node:crypto'
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { load } from 'cheerio'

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

export async function publishSiteIndexes(directory) {
  const root = fileURLToPath(directory)
  const files = (await readdir(root, { recursive: true })).filter(file => file.endsWith('.html')).sort()
  const pages = []
  for (const file of files) {
    const $ = load(await readFile(join(root, file), 'utf8'))
    if ($('meta[http-equiv="refresh"]').length) continue
    const canonical = $('link[rel="canonical"]').attr('href')
    if (!canonical) continue
    const path = file === 'index.html' ? '/' : '/' + file.slice(0, -5).split(sep).join('/')
    const title = path === '/' ? 'DeskMVC' : $('main h1').first().text().trim() || $('title').text().replace(/^DeskMVC · /, '')
    const description = $('meta[name="description"]').attr('content')
    const content = pageText($, $('main'))
    if (!title || !description || !content) throw new Error(`Missing page metadata or content for ${path}`)
    pages.push({ path, title, description, content, canonical })
  }

  const home = pages.find(page => page.path === '/')
  if (!home) throw new Error('Missing DeskMVC home page')
  const origin = new URL(home.canonical).origin
  const canonicalPages = pages.filter(page => new URL(page.canonical).pathname === page.path)
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...canonicalPages.map(({ canonical }) => `  <url><loc>${quoteXml(canonical)}</loc></url>`),
    '</urlset>',
  ].join('\n')
  const llms = ['# DeskMVC', '', `> ${home.description}`]
  const sections = [
    ['Start here', path => ['/', '/docs', '/contribute'].includes(path)],
    ['Documentation', path => path.startsWith('/docs/') && !path.startsWith('/docs/components/')],
    ['React component reference', path => path.startsWith('/docs/components/')],
    ['Plugins', path => path.startsWith('/plugins')],
    ['Examples', path => path.startsWith('/examples')],
    ['Blog', path => path.startsWith('/blog')],
    ['Optional', path => ['/license', '/privacy', '/terms'].includes(path)],
  ]
  for (const [heading, match] of sections) {
    llms.push('', `## ${heading}`, '')
    for (const { path, title, description, canonical } of canonicalPages.filter(page => match(page.path))) {
      llms.push(`- [${quoteMarkdown(title)}](${canonical}): ${description}`)
    }
  }
  llms.push('', `- [Website license text](${origin}/license.txt)`)
  await Promise.all([
    writeFile(join(root, 'sitemap.xml'), xml + '\n'),
    writeFile(join(root, 'llms.txt'), llms.join('\n') + '\n'),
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
  return sitemap.length
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const count = await publishSiteIndexes(new URL('../dist/', import.meta.url))
  console.log(`Published discovery files and chat context for ${count} pages.`)
}
