import { createHash } from 'node:crypto'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createElement, type ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('../', import.meta.url))
const output = resolve(root, 'dist/chat-context')
const entities: Record<string, string> = {
  amp: '&', apos: "'", quot: '"', lt: '<', gt: '>', '#x27': "'", '#39': "'",
}

// These snapshots come from React's own static markup. Keep block boundaries
// and code indentation while removing the page chrome and presentation tags.
function pageText(html: string) {
  return html
    .replace(/<(nav|aside|svg|script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<pre\b[^>]*>/gi, '\n```\n')
    .replace(/<\/pre>/gi, '\n```\n')
    .replace(/<li\b[^>]*>/gi, '\n- ')
    .replace(/<br\b[^>]*>|<\/(?:h[1-6]|p|li|tr|section|div|blockquote)>/gi, '\n')
    .replace(/<\/(?:td|th)>/gi, ' | ')
    .replace(/<[^>]+>/g, '')
    .replace(/&([a-z]+|#\d+|#x[0-9a-f]+);/gi, (match, key: string) => entities[key] ?? match)
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

const vite = await createServer({ root, server: { middlewareMode: true, ws: false } })
try {
  const { Home } = await vite.ssrLoadModule('/src/pages/Home.tsx') as typeof import('../src/pages/Home')
  const { Contribute } = await vite.ssrLoadModule('/src/pages/Contribute.tsx') as typeof import('../src/pages/Contribute')
  const { Docs, docTopics, packages, packageUrl } =
    await vite.ssrLoadModule('/src/pages/Docs.tsx') as typeof import('../src/pages/Docs')
  const { Examples, ExampleProject, examples } =
    await vite.ssrLoadModule('/src/pages/Examples.tsx') as typeof import('../src/pages/Examples')
  const { Plugins, plugins } = await vite.ssrLoadModule('/src/pages/Plugins.tsx') as typeof import('../src/pages/Plugins')
  const { Blog, posts } = await vite.ssrLoadModule('/src/pages/Blog.tsx') as typeof import('../src/pages/Blog')
  const { SitePolicy, sitePolicies } =
    await vite.ssrLoadModule('/src/pages/SitePolicies.tsx') as typeof import('../src/pages/SitePolicies')

  const pages = new Map<string, { title: string; description: string; content: string }>()
  function add(path: string, title: string, page: ReactElement, description?: string) {
    const html = renderToStaticMarkup(page)
    const intro = [...html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)]
      .map(match => pageText(match[1]).replace(/\s+/g, ' '))
      .find(paragraph => paragraph.length >= 40)
    const summary = description?.trim() || intro || title
    const content = pageText(html)
    if (!content || pages.has(path)) throw new Error(`Invalid chat context page: ${path}`)
    pages.set(path, {
      title,
      description: summary.length > 220 ? summary.slice(0, 217).replace(/\s+\S*$/, '') + '…' : summary,
      content,
    })
  }

  add('/', 'DeskMVC', createElement(Home), 'Overview of DeskMVC, an MVC framework for Electron desktop apps.')
  add('/contribute', 'Contribute to DeskMVC', createElement(Contribute, {}),
    'Submit feature requests, bug reports, and ideas, and vote for published community contributions.')
  add('/architecture', 'Architecture', createElement(Home),
    'How DeskMVC connects routes, controllers, models, views and the Electron application shell.')
  add('/docs', 'Documentation', createElement(Docs, { route: '/docs', topic: docTopics[0] }),
    'DeskMVC documentation entry point, covering framework concepts and application development.')
  add('/docs/packages', 'Package docs', createElement(Docs, { route: '/docs/packages' }),
    'Published DeskMVC packages and links to their API documentation and READMEs.')
  for (const topic of docTopics) {
    const path = `/docs/${topic.slug}`
    add(path, topic.title, createElement(Docs, { route: path, topic }))
  }
  for (const entry of packages) {
    const path = packageUrl(entry)
    add(path, entry.name, createElement(Docs, { route: path, entry }), entry.description)
  }

  add('/examples', 'Example Applications', createElement(Examples), 'Sample DeskMVC applications and implementation guides.')
  for (const example of examples) {
    const [, title, slug, description] = example
    add(`/examples/${slug}`, title, createElement(ExampleProject, { example }), description)
  }

  add('/plugins', 'Plugins', createElement(Plugins), 'Browse DeskMVC plugins by name, purpose and category.')
  for (const plugin of plugins) {
    add(`/plugins/${plugin.slug}`, plugin.title, createElement(Plugins, { plugin }), plugin.description)
  }

  add('/blog', 'Blog', createElement(Blog, {}), 'Recent DeskMVC announcements and articles.')
  add('/blog/archives', 'Blog archives', createElement(Blog, { archive: true }), 'Complete list of DeskMVC blog posts.')
  for (const post of posts) add(`/blog/${post.slug}`, post.title, createElement(Blog, { post }))
  for (const policy of sitePolicies) add(policy.path, policy.title, createElement(SitePolicy, { policy }))
  pages.set('/LICENSE', {
    title: 'Website license',
    description: 'The full license text for the DeskMVC website.',
    content: await readFile(resolve(root, 'LICENSE'), 'utf8'),
  })

  await rm(output, { recursive: true, force: true })
  await mkdir(resolve(output, 'pages'), { recursive: true })
  const sitemap = await Promise.all([...pages].map(async ([path, page]) => {
    const snapshot = JSON.stringify({ path, ...page })
    const file = createHash('sha256').update(snapshot).digest('hex') + '.json'
    await writeFile(resolve(output, 'pages', file), snapshot)
    return { path, title: page.title, description: page.description, file }
  }))
  await writeFile(resolve(output, 'sitemap.json'), JSON.stringify(sitemap, null, 2) + '\n')
  console.log(`Built chat context for ${sitemap.length} pages.`)
} finally {
  await vite.close()
}
