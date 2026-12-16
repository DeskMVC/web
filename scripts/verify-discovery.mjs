import { readdir, readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { load } from 'cheerio'
import { canonicalAliases, markdownPath, siteOrigin } from '../site.config.mjs'

const root = fileURLToPath(new URL('../dist/', import.meta.url))
const hosting = JSON.parse(await readFile(new URL('../firebase.json', import.meta.url))).hosting
const errors = []
const check = (condition, message) => { if (!condition) errors.push(message) }
const read = file => readFile(join(root, file), 'utf8')
const paths = (await readdir(root, { recursive: true, withFileTypes: true }))
  .filter(entry => entry.isFile()).map(entry => join(entry.parentPath, entry.name).slice(root.length))
const files = new Set(paths)
const pages = new Map()
const redirects = new Map(hosting.redirects.map(({ source, destination }) => [source, destination]))

const routeFor = file => file === 'index.html' ? '/' : '/' + file.replace(/(?:\/index)?\.html$/, '')
const pageMeta = ($, attribute, name) => $(`head meta[${attribute}="${name}"]`).attr('content')
const isNoindex = content => /(?:^|[\s,])(?:noindex|none)(?:$|[\s,])/i.test(content ?? '')
const isPublicContent = path => /^\/(?:docs|plugins|examples|blog)(?:\/|$)/.test(path)
const same = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort())

for (const file of paths.filter(file => extname(file) === '.html')) {
  const $ = load(await read(file))
  const path = routeFor(file)
  const refresh = pageMeta($, 'http-equiv', 'refresh')
  const noindex = ['robots', 'googlebot', 'bingbot', 'OAI-SearchBot']
    .some(name => isNoindex(pageMeta($, 'name', name)))
  const canonical = $('head link[rel=canonical]').attr('href')
  const heading = $('main h1').first().text().trim()
  const alternate = $('head link[rel=alternate][type="text/markdown"]').attr('href')
  const title = $('head title').text().trim()
  const description = pageMeta($, 'name', 'description')?.trim()
  const indexable = !refresh && !redirects.has(path) && !noindex && canonical === siteOrigin + path
  if (!refresh && !redirects.has(path)) {
    check(noindex || ($('head link[rel=canonical]').length === 1 &&
      canonical === siteOrigin + (canonicalAliases.get(path) ?? path)), `${path}: incorrect canonical URL`)
    check(!noindex || !isPublicContent(path), `${path}: public content has noindex`)
    check(path !== '/404' || noindex, '/404: missing noindex')
    check($('main').length === 1 && $('main h1').length === 1 && heading, `${path}: missing a single main page heading`)
    let previous = 1
    for (const heading of $('main h1, main h2, main h3, main h4, main h5, main h6')) {
      const level = Number(heading.name[1])
      check(level <= previous + 1, `${path}: skipped heading level at "${$(heading).text()}"`)
      previous = level
    }
  }
  if (indexable || canonicalAliases.has(path)) {
    check(alternate === siteOrigin + markdownPath(canonicalAliases.get(path) ?? path), `${path}: missing or incorrect Markdown alternate`)
  }
  if (!indexable) check(!files.has(markdownPath(path).slice(1)), `${path}: noncanonical page has a Markdown export`)
  pages.set(path, { $, canonical, title, description, indexable })
}

const canonicals = [...pages.entries()].filter(([, page]) => page.indexable)
const canonicalUrls = canonicals.map(([path]) => siteOrigin + path)
check(canonicalUrls.includes(siteOrigin + '/'), 'The homepage is missing or excluded from indexing')

const titles = new Set()
const descriptions = new Set()
for (const [path, { $, title, description, canonical }] of canonicals) {
  check(title && !titles.has(title), `${path}: missing or duplicate title "${title}"`)
  check(description && !descriptions.has(description), `${path}: missing or duplicate description "${description}"`)
  titles.add(title)
  descriptions.add(description)

  for (const [property, expected] of [['og:title', title], ['og:description', description], ['og:url', canonical]]) {
    check(pageMeta($, 'property', property) === expected, `${path}: incorrect ${property}`)
  }
  for (const [name, expected] of [['twitter:title', title], ['twitter:description', description], ['twitter:card', 'summary_large_image']]) {
    check(pageMeta($, 'name', name) === expected, `${path}: incorrect ${name}`)
  }
  const image = pageMeta($, 'property', 'og:image')
  check(image?.startsWith(siteOrigin + '/') && files.has(new URL(image).pathname.slice(1)), `${path}: invalid sharing image`)
  check(image === pageMeta($, 'name', 'twitter:image'), `${path}: Twitter and Open Graph images differ`)
  check($('head link[rel=describedby]').attr('href') === siteOrigin + '/llms.txt', `${path}: missing agent index link`)

  try {
    const json = JSON.parse($('script[type="application/ld+json"]').text())
    check(json['@context'] === 'https://schema.org' && Array.isArray(json['@graph']), `${path}: invalid JSON-LD graph`)
    const byType = type => json['@graph'].find(node => [node['@type']].flat().includes(type))
    if (path === '/') {
      for (const type of ['Organization', 'WebSite', 'SoftwareApplication']) {
        check(byType(type)?.url === canonical, `/: missing or invalid ${type} JSON-LD`)
      }
    } else {
      const crumbs = byType('BreadcrumbList')?.itemListElement
      check(Array.isArray(crumbs) && crumbs[0]?.item === siteOrigin + '/' && crumbs.at(-1)?.item === canonical &&
        crumbs.every((crumb, index) => crumb['@type'] === 'ListItem' && crumb.position === index + 1 &&
          crumb.name && canonicalUrls.includes(crumb.item)), `${path}: invalid breadcrumb trail`)
      const isBlogPost = path.startsWith('/blog/') && path !== '/blog/archives'
      const isTechArticle = path === '/docs' || path.startsWith('/docs/') && !['/docs/packages', '/docs/components'].includes(path) ||
        path.startsWith('/plugins/') || path.startsWith('/examples/')
      const article = isBlogPost ? byType('BlogPosting') : isTechArticle ? byType('TechArticle') : undefined
      check(!(isBlogPost || isTechArticle) || (article?.headline && article.mainEntityOfPage === canonical &&
        article.description === description && article.publisher?.['@id'] === siteOrigin + '/#organization'),
      `${path}: missing or invalid article JSON-LD`)
      const published = pageMeta($, 'property', 'article:published_time')
      check(!published || (article?.datePublished === published && Number.isFinite(Date.parse(published))), `${path}: invalid publication date`)
      check(pageMeta($, 'property', 'og:type') === (article ? 'article' : 'website'), `${path}: incorrect Open Graph page type`)
    }
  } catch (error) {
    errors.push(`${path}: invalid JSON-LD (${error.message})`)
  }
}

function linkTarget(url) {
  let path = decodeURIComponent(url.pathname).replace(/\/+$/, '') || '/'
  path = redirects.get(path) ?? path
  return path
}

const edges = new Map()
for (const [path, { $, canonical, indexable }] of pages) {
  if (canonical && !indexable && !redirects.has(path) && !pageMeta($, 'http-equiv', 'refresh')) {
    check(canonicalUrls.includes(canonical), `${path}: canonical does not resolve to an indexed page`)
  }
  const links = new Set()
  for (const element of $('a[href], img[src]')) {
    const raw = $(element).attr('href') ?? $(element).attr('src')
    let url, target
    try {
      url = new URL(raw, siteOrigin + path)
      if (url.origin !== siteOrigin) continue
      target = linkTarget(url)
    } catch {
      errors.push(`${path}: malformed URL ${raw}`)
      continue
    }
    const page = pages.get(target)
    check(page || files.has(target.slice(1)), `${path}: broken link or image ${raw}`)
    if (url.hash && page) {
      let id
      try { id = decodeURIComponent(url.hash.slice(1)) } catch { id = url.hash.slice(1) }
      check(page.$('[id]').toArray().some(el => page.$(el).attr('id') === id), `${path}: missing fragment ${raw}`)
    }
    if (element.name === 'a' && page?.canonical?.startsWith(siteOrigin + '/')) links.add(new URL(page.canonical).pathname)
  }
  edges.set(path, links)
}
const reachable = new Set(['/'])
for (const path of reachable) for (const target of edges.get(path) ?? []) reachable.add(target)
for (const [path] of canonicals) check(reachable.has(path), `${path}: no crawlable path from the homepage`)

const xml = load(await read('sitemap.xml'), { xml: true })
check(xml('urlset').attr('xmlns') === 'http://www.sitemaps.org/schemas/sitemap/0.9', 'Invalid XML sitemap namespace')
check(same(xml('urlset > url > loc').map((_, element) => xml(element).text()).get(), canonicalUrls),
  'Sitemap URLs differ from the canonical public HTML pages')

const robots = await read('robots.txt')
for (const crawler of ['Googlebot', 'Bingbot', 'OAI-SearchBot', '*']) {
  check(robots.split(/\r?\n/).includes(`User-agent: ${crawler}`), `robots.txt: missing ${crawler}`)
}
check(/^Allow: \/$/m.test(robots) && !/^Disallow:\s*\S/im.test(robots) &&
  robots.includes(`Sitemap: ${siteOrigin}/sitemap.xml`), 'robots.txt must allow public content and advertise the production sitemap')

const llms = await read('llms.txt')
const full = await read('llms-full.txt')
const sources = [...full.matchAll(/^Source: <([^>]+)>$/gm)]
check(llms.startsWith('# DeskMVC\n') && llms.includes(`](${siteOrigin}/llms-full.txt)`), 'Invalid llms.txt introduction or full-document link')
check(full.startsWith('# DeskMVC\n') && same(sources.map(match => match[1]), canonicalUrls), 'llms-full.txt has missing, duplicate, or noncanonical source URLs')
const sections = new Map(sources.map((match, index) => [
  match[1], full.slice(match.index + match[0].length, sources[index + 1]?.index),
]))
for (const [path, { $, canonical }] of canonicals) {
  const companion = markdownPath(path)
  check(llms.includes(`](${siteOrigin}${companion})`), `${path}: Markdown link missing from llms.txt`)
  const document = await read(companion.slice(1))
  check(document.startsWith('# ') && document.includes(`\nSource: <${canonical}>\n`), `${path}: invalid Markdown page heading or source`)
  const markdown = sections.get(canonical) ?? ''
  check(markdown.trim().length > 50 && document.trim().length > 100, `${path}: missing exported text`)
  for (const code of $('main pre').map((_, element) => $(element).text().trimEnd()).get()) {
    check(!code || markdown.includes(code), `${path}: llms-full.txt lost a code example`)
    check(!code || document.includes(code), `${path}: Markdown companion lost a code example`)
  }
}

if (errors.length) {
  console.error(errors.join('\n'))
  process.exitCode = 1
} else {
  console.log(`Verified discovery files, metadata, links, and structured data for ${canonicals.length} canonical pages.`)
}
