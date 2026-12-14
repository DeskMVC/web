import { useEffect, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import Markdown, { defaultUrlTransform } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import packages from '../content/packages.json'
import './styles.css'
import { Home, SiteFooter, SiteHeader, source } from './Home.jsx'

const posts = Object.entries(
  import.meta.glob('../content/posts/*.md', { eager: true, query: '?raw', import: 'default' }),
).map(([path, markdown]) => {
  const slug = path.split('/').at(-1).replace(/\.md$/, '')
  const heading = markdown.match(/^#\s+(.+)\r?$/m)
  return {
    slug,
    title: heading?.[1].trim() || slug.replaceAll('-', ' '),
    body: heading ? markdown.replace(heading[0], '').trim() : markdown,
  }
}).sort((left, right) => right.slug.localeCompare(left.slug))

const packageSlug = entry => entry.name.split('/').at(-1)
const packageSource = entry => `${source}/tree/main/${entry.path}`

// Hash routes survive direct visits and reloads on a static host.
function subscribe(callback) {
  window.addEventListener('hashchange', callback)
  return () => window.removeEventListener('hashchange', callback)
}

function readRoute() {
  return window.location.hash.slice(1) || '/'
}

function Blog({ post }) {
  if (post) return <article className="content prose">
    <a href="#/blog">All posts</a>
    <h1>{post.title}</h1>
    <Markdown remarkPlugins={[remarkGfm]}>{post.body}</Markdown>
  </article>

  return <section className="content">
    <h1>Blog</h1>
    {posts.length ? <ul className="link-list">
      {posts.map(({ slug, title }) => <li key={slug}><a href={`#/blog/${slug}`}>{title}</a></li>)}
    </ul> : <p>No posts yet.</p>}
  </section>
}

function PackageDocs({ entry }) {
  const exports = typeof entry.exports === 'string'
    ? { '.': entry.exports }
    : entry.exports
  const binaries = typeof entry.bin === 'string'
    ? { [packageSlug(entry)]: entry.bin }
    : entry.bin

  function resolveReadmeUrl(url, key) {
    const safeUrl = defaultUrlTransform(url)
    if (!safeUrl || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(safeUrl)) return safeUrl
    if (safeUrl.startsWith('#')) return `${source}/blob/main/${entry.path}/README.md${safeUrl}`
    const relativeUrl = new URL(safeUrl, `${source}/blob/main/${entry.path}/`)
    if (key === 'src') relativeUrl.searchParams.set('raw', 'true')
    return relativeUrl.href
  }

  return <article className="content prose">
    <a href="#/docs">All packages</a>
    <h1>{entry.name}</h1>
    <p>Version {entry.version} · <a href={packageSource(entry)}>Package source</a></p>
    {entry.description && <p>{entry.description}</p>}
    {entry.readme ? (
      <Markdown
        remarkPlugins={[remarkGfm]}
        urlTransform={resolveReadmeUrl}
        components={{ h1: 'h2' }}
      >{entry.readme}</Markdown>
    ) : <p>This package has no README. Its package manifest lists the entry points below.</p>}
    {exports && <EntryList title="Package exports" entries={exports} />}
    {binaries && <EntryList title="Commands" entries={binaries} />}
  </article>
}

function EntryList({ title, entries }) {
  return <section>
    <h2>{title}</h2>
    <dl className="entry-list">
      {Object.entries(entries).map(([name, target]) => <div key={name}>
        <dt><code>{name}</code></dt>
        <dd><code>{typeof target === 'string' ? target : JSON.stringify(target)}</code></dd>
      </div>)}
    </dl>
  </section>
}

function Docs() {
  return <section className="content">
    <h1>Package docs</h1>
    <ul className="link-list">
      {packages.map(entry => <li key={entry.name}>
        <a href={`#/docs/${packageSlug(entry)}`}>{entry.name}</a>
        <span>{entry.version}</span>
      </li>)}
    </ul>
  </section>
}

function NotFound() {
  return <section className="content">
    <h1>Page not found</h1>
    <p><a href="#/">Return to DeskMVC</a></p>
  </section>
}

function App() {
  const route = useSyncExternalStore(subscribe, readRoute)
  const [, section, slug, ...rest] = route.split('/')
  const post = section === 'blog' && posts.find(entry => entry.slug === slug)
  const entry = section === 'docs' && packages.find(item => packageSlug(item) === slug)
  let title = 'Page not found'
  let page = <NotFound />

  const homeSection = ['/architecture', '/examples'].includes(route) ? section : null
  const isHome = route === '/' || Boolean(homeSection)

  if (isHome) {
    title = 'MVC for Electron'
    page = <Home />
  } else if (route === '/blog' || (post && !rest.length)) {
    title = post?.title || 'Blog'
    page = <Blog post={post} />
  } else if (route === '/docs' || (entry && !rest.length)) {
    title = entry?.name || 'Package docs'
    page = entry ? <PackageDocs entry={entry} /> : <Docs />
  }

  useEffect(() => {
    document.title = `DeskMVC · ${title}`
    if (homeSection) {
      const target = document.getElementById(homeSection)
      target?.focus({ preventScroll: true })
      target?.scrollIntoView()
    } else {
      window.scrollTo(0, 0)
    }
  }, [route, title, homeSection])

  return <>
    <SiteHeader section={section} />
    <main className={isHome ? undefined : 'site-container'}>{page}</main>
    <SiteFooter />
  </>
}

createRoot(document.getElementById('root')).render(<App />)
