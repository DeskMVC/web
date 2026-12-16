import { useState } from 'react'
import { ArrowRight, CodeXml } from 'lucide-react'
import catalog from '../../content/plugins.json'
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
export type Plugin = (typeof plugins)[number]

const categories = [...new Set(plugins.map(plugin => plugin.category))].sort()
export function Plugins() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')

  const terms = query.trim().toLowerCase().split(/\s+/)
  const results = plugins.filter(item => {
    const searchable = [item.title, item.name, item.description, item.category, ...item.tags].join(' ').toLowerCase()
    return (!category || item.category === category) && terms.every(term => searchable.includes(term))
  })

  return <ProjectLayout titleId="plugins-title">
    <div className="plugin-index">
      <h1 id="plugins-title">Electron plugins and integrations</h1>
      <p>Connect a desktop app to <a href="/docs/local-databases">local databases</a>, <a href="/docs/remote-databases">remote databases</a>, <a href="/docs/cloud-services">cloud services</a>, and the <a href="/docs/working-with-files">local filesystem</a>. Each plugin guide includes setup and a TypeScript example.</p>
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
