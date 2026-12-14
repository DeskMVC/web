import { useEffect, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import Markdown, { defaultUrlTransform } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import packages from '../content/packages.json'
import './styles.css'

const source = 'https://github.com/DeskMVC/dev'
const examples = [
  ['Greeting', 'greeting', 'Follow a request from a React view through a controller and model.'],
  ['Notes Workspace', 'notes-workspace', 'Load and save local Markdown files from an editor.'],
  ['Todo DB SQLite', 'todo-db-sqlite', 'Manage tasks stored in a local SQLite database.'],
]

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

function Landing() {
  return <>
    <section className="hero">
      <h1>MVC for Electron apps</h1>
      <p>DeskMVC is a minimal desktop framework for TypeScript and React. Controllers and models run in Electron’s main process. React views receive controller responses over IPC.</p>
      <a className="button" href="#/docs">Read the docs</a>
    </section>
    <section className="examples" aria-labelledby="examples">
      <h2 id="examples">Example apps</h2>
      <div className="cards">
        {examples.map(([title, slug, description]) => (
          <article className="card" key={slug}>
            <h3><a href={`${source}/tree/main/examples/${slug}`}>{title}</a></h3>
            <p>{description}</p>
          </article>
        ))}
      </div>
    </section>
  </>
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

  if (route === '/') {
    title = 'MVC for Electron'
    page = <Landing />
  } else if (route === '/blog' || (post && !rest.length)) {
    title = post?.title || 'Blog'
    page = <Blog post={post} />
  } else if (route === '/docs' || (entry && !rest.length)) {
    title = entry?.name || 'Package docs'
    page = entry ? <PackageDocs entry={entry} /> : <Docs />
  }

  useEffect(() => {
    document.title = `DeskMVC · ${title}`
    window.scrollTo(0, 0)
  }, [route, title])

  return <>
    <header>
      <a className="brand" href="#/">DeskMVC</a>
      <nav aria-label="Main navigation">
        <a href="#/docs" aria-current={section === 'docs' ? 'location' : undefined}>Docs</a>
        <a href="#/blog" aria-current={section === 'blog' ? 'location' : undefined}>Blog</a>
        <a href={source}>GitHub</a>
      </nav>
    </header>
    <main>{page}</main>
    <footer><a href="https://github.com/DeskMVC">DeskMVC on GitHub</a></footer>
  </>
}

createRoot(document.getElementById('root')).render(<App />)
