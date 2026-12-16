import { useState } from 'react'
import { ArrowRight, CodeXml, ExternalLink } from 'lucide-react'
import Markdown, { defaultUrlTransform } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import catalog from '../../content/plugins.json'
import { CodeBlock } from '../components/CodeBlock'
import { GitHubIcon } from '../components/GitHubIcon'
import { ProjectLayout } from '../components/ProjectLayout'

const platformIcons = import.meta.glob<string>('../assets/plugin-icons/*.{svg,png}', {
  eager: true, query: '?url', import: 'default',
})

const pluginMetadata: Partial<Record<string, { tags: string[]; icon?: string }>> = {
  'db-duckdb': { icon: 'duckdb.svg', tags: ['Embedded', 'SQL', 'Analytics'] },
  'db-mariadb': { icon: 'mariadb.svg', tags: ['Relational', 'SQL', 'Connection pool'] },
  'db-mongodb': { icon: 'mongodb.svg', tags: ['Document database', 'NoSQL', 'BSON'] },
  'db-mysql': { icon: 'mysql.svg', tags: ['Relational', 'SQL', 'Connection pool'] },
  'db-oracle': { icon: 'oracle.svg', tags: ['Relational', 'PL/SQL', 'Connection pool'] },
  'db-postgres': { icon: 'postgresql.svg', tags: ['Relational', 'SQL', 'JSONB'] },
  'db-redis': { icon: 'redis.svg', tags: ['In-memory', 'Key–value', 'Caching'] },
  'db-sqlite': { icon: 'sqlite.svg', tags: ['Embedded', 'SQL', 'Offline'] },
  'db-sqlserver': { icon: 'microsoftsqlserver.svg', tags: ['Relational', 'T-SQL', 'Connection pool'] },
  'db-valkey': { icon: 'valkey.png', tags: ['In-memory', 'Key–value', 'Message queues'] },
  'firebase-admin': { icon: 'firebase.svg', tags: ['Admin SDK', 'Authentication', 'Firestore'] },
  'firebase-web': { icon: 'firebase.svg', tags: ['Web SDK', 'Authentication', 'Firestore'] },
  openai: { tags: ['Text generation', 'Embeddings', 'Main process'] },
  github: { tags: ['REST API', 'Issues', 'Pull requests'] },
  workspace: { tags: ['Filesystem', 'Local storage', 'Main process'] },
}

export const plugins = catalog.plugins.map(plugin => {
  const metadata = pluginMetadata[plugin.slug]
  return {
    ...plugin,
    tags: metadata?.tags ?? [plugin.category],
    icon: metadata?.icon && platformIcons[`../assets/plugin-icons/${metadata.icon}`],
  }
})
type Plugin = (typeof plugins)[number]

const categories = [...new Set(plugins.map(plugin => plugin.category))].sort()
const exampleLinks: Record<string, { href: string; label: string }> = {
  'db-sqlite': { href: '/examples/todo-db-sqlite', label: 'Todo Database example' },
  workspace: { href: '/examples/notes-workspace', label: 'Notes Workspace example' },
  openai: { href: '/examples/openai-chat', label: 'OpenAI Chat example' },
  'ui-charts': { href: '/examples/chart-gallery', label: 'Chart Gallery example' },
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
    const searchable = [item.title, item.name, item.description, item.category, ...item.tags].join(' ').toLowerCase()
    return (!category || item.category === category) && terms.every(term => searchable.includes(term))
  })

  return <ProjectLayout titleId="plugins-title">
    <div className="plugin-index">
      <h1 id="plugins-title">Plugins</h1>
      <div className="plugin-search">
        <label>
          Search plugins
          <input type="search" value={query} onChange={event => setQuery(event.target.value)} />
        </label>
        <label>
          Category
          <select value={category} onChange={event => setCategory(event.target.value)}>
            <option value="">All categories</option>
            {categories.map(item => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
      </div>
      <p role="status">{results.length} {results.length === 1 ? 'plugin' : 'plugins'} found</p>
      {results.length > 0 ? <ul className="plugin-grid">
        {results.map(item => <li key={item.slug} className="catalog-card">
          <div className="catalog-card-copy">
            <div className="plugin-card-heading">
              {item.icon ? <img src={item.icon} alt="" width={28} height={28} />
                : item.slug === 'github' ? <GitHubIcon size={28} />
                : <CodeXml size={28} aria-hidden="true" />}
              <h2>{item.title}</h2>
            </div>
            <p>{item.description}</p>
            <ul className="plugin-tags" role="list" aria-label="Tags">
              {item.tags.map(tag => <li key={tag}>{tag}</li>)}
            </ul>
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
