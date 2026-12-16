import { useState } from 'react'
import { ArrowRight, ExternalLink } from 'lucide-react'
import Markdown, { defaultUrlTransform } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import catalog from '../../content/plugins.json'
import { CodeBlock } from '../components/CodeBlock'
import { ProjectLayout } from '../components/ProjectLayout'

export const plugins = catalog.plugins
type Plugin = (typeof plugins)[number]

const categories = [...new Set(plugins.map(plugin => plugin.category))].sort()
const exampleLinks: Record<string, { href: string; label: string }> = {
  'db-sqlite': { href: '/examples/todo-db-sqlite', label: 'Todo Database example' },
  workspace: { href: '/examples/notes-workspace', label: 'Notes Workspace example' },
}

function PluginDetail({ plugin }: { plugin: Plugin }) {
  const example = exampleLinks[plugin.slug]
  const revision = plugin.revision ?? catalog.revision
  const source = `https://github.com/DeskMVC/core/tree/${revision}`

  function readmeUrl(url: string, key: string) {
    const safeUrl = defaultUrlTransform(url)
    if (!safeUrl || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(safeUrl)) return safeUrl
    const repository = key === 'src'
      ? `https://raw.githubusercontent.com/DeskMVC/core/${revision}`
      : `https://github.com/DeskMVC/core/blob/${revision}`
    return new URL(safeUrl, `${repository}/${plugin.path}/README.md`).href
  }

  return <ProjectLayout titleId="plugin-title">
    <div className="project-detail article-content">
      <div className="prose">
        <a className="docs-back" href="/plugins">All plugins</a>
        <h1 id="plugin-title">{plugin.title}</h1>
        <p><code>{plugin.name}</code> · {plugin.category} · {plugin.version}</p>
        {plugin.description && <p>{plugin.description}</p>}

        {(plugin.install || plugin.usage || plugin.setup) && <section aria-labelledby="plugin-usage-title">
          <h2 id="plugin-usage-title">Basic usage</h2>
          {plugin.install && <CodeBlock code={plugin.install} language="bash" />}
          {plugin.setup && <Markdown urlTransform={readmeUrl}>{plugin.setup}</Markdown>}
          {plugin.usage && <CodeBlock code={plugin.usage} language="typescript" />}
        </section>}

        <section aria-labelledby="plugin-readme-title">
          <h2 id="plugin-readme-title">README</h2>
          {plugin.readme ? <Markdown
            remarkPlugins={[remarkGfm]}
            urlTransform={readmeUrl}
            components={{ h1: 'h3', h2: 'h4', h3: 'h5', h4: 'h6' }}
          >{plugin.readme}</Markdown> : <p>This package has no README in DeskMVC Core.</p>}
        </section>
      </div>
    </div>
    <aside className="project-sidebar">
      <a className="project-action primary-project-action project-source" href={`${source}/${plugin.path}`}>
        View source <ExternalLink size={15} aria-hidden="true" />
      </a>
      {example && <a className="project-action project-source" href={example.href}>{example.label}</a>}
    </aside>
  </ProjectLayout>
}

export function Plugins({ plugin }: { plugin?: Plugin }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  if (plugin) return <PluginDetail plugin={plugin} />

  const terms = query.trim().toLowerCase().split(/\s+/)
  const results = plugins.filter(item => {
    const searchable = [item.title, item.name, item.description, item.category].join(' ').toLowerCase()
    return (!category || item.category === category) && terms.every(term => searchable.includes(term))
  })

  return <ProjectLayout titleId="plugins-title">
    <div className="project-detail plugin-index">
      <h1 id="plugins-title">Plugins</h1>
      <div className="plugin-search">
        <label htmlFor="plugin-query">Search plugins</label>
        <input id="plugin-query" type="search" value={query} onChange={event => setQuery(event.target.value)} />
      </div>
      <p role="status">{results.length} {results.length === 1 ? 'plugin' : 'plugins'} found</p>
    </div>
    <aside className="project-sidebar">
      <section className="project-sidebar-panel" aria-labelledby="plugin-categories-title">
        <h2 id="plugin-categories-title">Categories</h2>
        <ul className="project-sidebar-links plugin-categories">
          <li><button type="button" aria-pressed={!category} onClick={() => setCategory('')}>All plugins</button></li>
          {categories.map(item => <li key={item}>
            <button type="button" aria-pressed={item === category} onClick={() => setCategory(item)}>{item}</button>
          </li>)}
        </ul>
      </section>
    </aside>
    <div className="project-detail plugin-results">
      {results.length > 0 ? <ul className="plugin-grid">
        {results.map(item => <li key={item.slug} className="catalog-card">
          <div className="catalog-card-copy">
            <h2>{item.title}</h2>
            <p>{item.description}</p>
            <div className="project-actions">
              <a className="project-action primary-project-action" href={`/plugins/${item.slug}`} aria-label={`View ${item.title}`}>
                View plugin <ArrowRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        </li>)}
      </ul> : <p>Try a different search or category.</p>}
    </div>
  </ProjectLayout>
}
