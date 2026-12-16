import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { setTimeout } from 'node:timers/promises'
import { load } from 'cheerio'
import { markdownPath, siteOrigin } from '../site.config.mjs'

const files = ['robots.txt', 'sitemap.xml', 'llms.txt', 'llms-full.txt']
const content = new Map(await Promise.all(files.map(async file => [
  file, await readFile(new URL(`../dist/${file}`, import.meta.url), 'utf8'),
])))
const xml = load(content.get('sitemap.xml'), { xml: true })
const urls = xml('urlset > url > loc').map((_, element) => xml(element).text()).get()

async function get(url, options = {}) {
  return fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(15_000), ...options })
}

async function verifyRelease() {
  await Promise.all(files.map(async path => {
    const response = await get(new URL(path, siteOrigin))
    assert.equal(response.status, 200, path)
    assert.match(response.headers.get('content-type') ?? '', path.endsWith('.xml') ? /xml/ : /text\/plain/, path)
    assert.ok(await response.text() === content.get(path), `${path}: live file differs from the build`)
  }))
}

for (let attempt = 1; ; attempt++) {
  try {
    await verifyRelease()
    break
  } catch (error) {
    if (attempt === 4) throw error
    console.log(`Waiting for production discovery files to match this build (attempt ${attempt}).`)
    await setTimeout(5000)
  }
}

for (const crawler of ['Googlebot', 'Bingbot', 'OAI-SearchBot']) {
  const response = await get(siteOrigin + '/docs', { headers: { 'User-Agent': crawler } })
  assert.equal(response.status, 200, `${crawler} could not fetch documentation`)
  assert.doesNotMatch(response.headers.get('x-robots-tag') ?? '', /noindex/i, crawler)
}

for (let offset = 0; offset < urls.length; offset += 12) {
  await Promise.all(urls.slice(offset, offset + 12).map(async url => {
    const path = markdownPath(new URL(url).pathname)
    const [response, companion] = await Promise.all([get(url), get(siteOrigin + path)])
    assert.equal(response.status, 200, url)
    const $ = load(await response.text())
    assert.equal($('link[rel=canonical]').attr('href'), url)
    assert.ok($('main h1').text().trim(), `${url}: missing static page content`)
    assert.doesNotMatch(response.headers.get('x-robots-tag') ?? '', /noindex/i, url)
    assert.doesNotMatch($('meta[name=robots]').attr('content') ?? '', /noindex/i, url)
    assert.ok($('script[type="application/ld+json"]').length, `${url}: missing JSON-LD`)
    assert.equal($('link[rel=alternate][type="text/markdown"]').attr('href'), siteOrigin + path)
    assert.equal(companion.status, 200, path)
    assert.match(companion.headers.get('content-type') ?? '', /^text\/markdown\b/i, path)
    assert.ok(await companion.text() === await readFile(new URL(`../dist${path}`, import.meta.url), 'utf8'),
      `${path}: live Markdown differs from the build`)
  }))
}

const snapshots = await get(siteOrigin + '/chat-context/sitemap.json')
assert.equal(snapshots.status, 200)
assert.match(snapshots.headers.get('x-robots-tag') ?? '', /noindex/i)
assert.equal((await get(siteOrigin + '/.well-known/deskmvc-discovery-404-check')).status, 404)
console.log(`Verified four discovery files and ${urls.length} canonical pages with Markdown companions on ${siteOrigin}.`)
