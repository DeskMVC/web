import Markdown, { defaultUrlTransform } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import packageSnapshot from '../../content/packages.json'
import { source } from '../repository'

type PackageEntry = {
  name: string
  version: string
  description?: string
  path: string
  readme: string | null
  exports?: string | Record<string, unknown>
  bin?: string | Record<string, string>
}

export const packages: PackageEntry[] = packageSnapshot

export const packageSlug = (entry: PackageEntry) => entry.name.slice(entry.name.lastIndexOf('/') + 1)
const packageSource = (entry: PackageEntry) => `${source}/tree/main/${entry.path}`

export function PackageDocs({ entry }: { entry: PackageEntry }) {
  const exports = typeof entry.exports === 'string'
    ? { '.': entry.exports }
    : entry.exports
  const binaries = typeof entry.bin === 'string'
    ? { [packageSlug(entry)]: entry.bin }
    : entry.bin

  function resolveReadmeUrl(url: string, key: string) {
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

function EntryList({ title, entries }: { title: string; entries: Record<string, unknown> }) {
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

export function Docs() {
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
