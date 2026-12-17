import { useState } from 'react'
import { PluginIcon } from '../components/PluginIcon'
import { ProjectLayout } from '../components/ProjectLayout'
import type { CatalogEntry, CatalogStatus } from './pluginCatalog'

const columns = [
  ['public', 'Public', 'Ready for our first release.'],
  ['testing', 'Testing', 'Testing queue clear.'],
  ['development', 'Development', 'Backlog clear.'],
  ['proposed', 'Proposed', 'No pending plugins.'],
] as const satisfies ReadonlyArray<readonly [CatalogStatus, string, string]>

export function Plugins({ entries }: { entries: CatalogEntry[] }) {
  const categories = [...new Set(entries.map(plugin => plugin.category))].sort()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const terms = query.trim().toLowerCase().split(/\s+/)
  const results = entries.filter(item => {
    const searchable = [
      item.title, item.slug, item.guideSlug, item.packageName, item.description, item.category,
      ...item.tags, ...item.libraries,
    ].join(' ').toLowerCase()
    return (!category || item.category === category) && terms.every(term => searchable.includes(term))
  })

  return <ProjectLayout titleId="plugins-title">
    <div className="plugin-index">
      <h1 id="plugins-title">Electron plugins and integrations</h1>
      <p>Connect a desktop app to <a href="/docs/local-databases">local databases</a>, <a href="/docs/remote-databases">remote databases</a>, <a href="/docs/cloud-services">cloud services</a>, and the <a href="/docs/working-with-files">local filesystem</a>. Search by technology, library, or use case. Entries with guides include setup and examples.</p>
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
      <div className="plugin-board" role="region" aria-label="Plugins by status" tabIndex={0}>
        {columns.map(([status, label, emptyText]) => {
          const items = results.filter(item => item.status === status)
          return <section key={status} className="plugin-column" data-status={status} aria-labelledby={`plugin-column-${status}`}>
            <header className="plugin-column-heading">
              <h2 id={`plugin-column-${status}`}>{label}</h2>
              <span aria-label={`${items.length} plugins`}>{items.length}</span>
            </header>
            <div className="plugin-column-body" role="region" aria-label={`${label} plugins`} tabIndex={items.length ? 0 : undefined}>
              {status === 'proposed' && <form className="plugin-proposal" action="/contribute#contribution-form" method="get">
                <input name="tag" type="hidden" value="plugin" />
                <textarea name="title" rows={4} maxLength={100} required aria-label="Plugin proposal"
                  placeholder="What would you like to add to DeskMVC" />
                <button className="project-action primary-project-action" type="submit">Propose new plugin</button>
              </form>}
              {items.length ? <ul className="plugin-grid">
                {items.map(item => <li key={item.slug} className="catalog-card">
                  <div className="catalog-card-copy">
                    <div className="plugin-card-heading">
                      <PluginIcon slug={item.slug} icon={item.icon} size={28} />
                      <h3>{item.title}</h3>
                      <a className="plugin-detail-action" href={`/plugins/${item.guideSlug}`} aria-label={`Details for ${item.title}`}>Details</a>
                    </div>
                    <p>{item.description}</p>
                    <ul className="plugin-tags" role="list" aria-label="Tags">
                      {item.tags.map(tag => <li key={tag}>{tag}</li>)}
                    </ul>
                  </div>
                </li>)}
              </ul> : <p className="plugin-column-empty">{query.trim() || category ? 'No matches.' : emptyText}</p>}
            </div>
          </section>
        })}
      </div>

    </div>
  </ProjectLayout>
}
