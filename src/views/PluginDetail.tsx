import { Check, ExternalLink } from 'lucide-react'
import { defaultUrlTransform } from 'react-markdown'
import { DocsMarkdown } from '../components/DocsMarkdown'
import { PluginIcon } from '../components/PluginIcon'
import { ProjectLayout } from '../components/ProjectLayout'
import { integrationGuides } from './pluginGuides'
import { pluginStatusLabels, relatedPluginsFor, type Plugin } from './pluginCatalog'

const coverageMetrics = [
  ['lines', 'Lines'],
  ['branches', 'Branches'],
  ['functions', 'Functions'],
] as const

function libraryUrl(library: string) {
  if (library === 'fetch') return 'https://nodejs.org/api/globals.html#fetch'
  if (library.startsWith('node:')) return `https://nodejs.org/api/${library.slice(5)}.html`
  return `https://www.npmjs.com/package/${library}`
}

export function PluginDetail({ plugin }: { plugin: Plugin }) {
  const guide = integrationGuides[plugin.slug]
  const source = `https://github.com/DeskMVC/core/tree/${plugin.revision}`
  const coverage = plugin.coverage
  const hasMeasuredCoverage = coverage && coverageMetrics.some(([key]) => coverage[key].covered > 0)
  const relatedPlugins = relatedPluginsFor(plugin)
  const installation = plugin.installation?.replace(
    /^(?:Run this from|From) your DeskMVC app directory[^\n]*\n\s*(?=```)/,
    '',
  )

  function readmeUrl(url: string, key: string) {
    const safeUrl = defaultUrlTransform(url)
    if (!safeUrl || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(safeUrl)) return safeUrl
    const repository = key === 'src'
      ? `https://raw.githubusercontent.com/DeskMVC/core/${plugin.revision}`
      : `https://github.com/DeskMVC/core/blob/${plugin.revision}`
    return new URL(safeUrl, `${repository}/${plugin.path}/README.md`).href
  }

  return <ProjectLayout titleId="plugin-title">
    <div className="project-detail article-content">
      <div className="prose">
        <a className="docs-back" href="/plugins">All plugins</a>
        <h1 id="plugin-title">{plugin.title}</h1>
        {plugin.tags.length > 0 && <ul className="plugin-tags" role="list" aria-label="Tags">
          {plugin.tags.map(tag => <li key={tag}>{tag}</li>)}
        </ul>}
        <p className="plugin-description">{guide?.description ?? plugin.description}</p>
        <DocsMarkdown urlTransform={readmeUrl}>{plugin.readme}</DocsMarkdown>
        {guide && <section aria-labelledby="plugin-use-case-title">
          <h2 id="plugin-use-case-title">When to use it</h2>
          <p>{guide.useCase}</p>
        </section>}
        {guide?.links && <section aria-labelledby="plugin-related-title">
          <h2 id="plugin-related-title">Related guides and examples</h2>
          <ul>{guide.links.map(link => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}</ul>
        </section>}
        {plugin.slug === 'ui-charts' && <p>See the React reference for <a href="/docs/components/line-chart">LineChart</a>, <a href="/docs/components/bar-chart">BarChart</a>, <a href="/docs/components/pie-chart">PieChart</a>, and <a href="/docs/components/doughnut-chart">DoughnutChart</a>.</p>}
      </div>
    </div>
    <aside className="project-sidebar" aria-label="Plugin details">
      {installation && <div className="plugin-installation">
        <DocsMarkdown urlTransform={readmeUrl}>{installation}</DocsMarkdown>
      </div>}
      <section className="project-sidebar-panel plugin-package-info" aria-labelledby="plugin-package-title">
        <h2 id="plugin-package-title">Package details</h2>
        <dl className="entry-list">
          <div><dt>Status</dt><dd>{pluginStatusLabels[plugin.status]}</dd></div>
          <div><dt>Package</dt><dd><code>{plugin.name}</code></dd></div>
          <div><dt>Version</dt><dd>{plugin.version}</dd></div>
          <div><dt>Category</dt><dd>{plugin.category}</dd></div>
        </dl>
        {(coverage || plugin.testsPassing > 0) && <>
          <div className="plugin-coverage-heading">
            <h3>Test coverage</h3>
            {plugin.testsPassing > 0 && <span className="plugin-tests-passing">
              <Check size={14} aria-hidden="true" />
              {plugin.testsPassing} {plugin.testsPassing === 1 ? 'test' : 'tests'} passing
            </span>}
          </div>
          {coverage && (hasMeasuredCoverage || plugin.testsPassing > 0) ? <dl className="entry-list plugin-coverage">
            {coverageMetrics.map(([key, label]) => {
              const { covered, total, percent } = coverage[key]
              return <div key={key}>
                <dt>{label}</dt>
                <dd>{percent === null ? 'N/A' : `${percent}% (${covered}/${total})`}</dd>
              </div>
            })}
          </dl> : <p>No test coverage recorded yet.</p>}
        </>}
        {plugin.libraries.length > 0 && <>
          <h3 id="plugin-libraries-title">Libraries</h3>
          <ul className="plugin-libraries" role="list" aria-labelledby="plugin-libraries-title">
            {plugin.libraries.map(library => <li key={library}>
              <a href={libraryUrl(library)} target="_blank" rel="noopener noreferrer"
                aria-label={`${library} (opens in a new tab)`}>
                <code>{library}</code>
              </a>
            </li>)}
          </ul>
        </>}
      </section>
      {plugin.sourceAvailable && <a className="project-action primary-project-action project-source" href={`${source}/${plugin.path}`}>
        View source <ExternalLink size={15} aria-hidden="true" />
      </a>}
      {relatedPlugins.length > 0 && <section className="related-plugins" aria-labelledby="related-plugins-title">
        <h2 id="related-plugins-title">Related plugins</h2>
        <ul className="related-plugin-cards" role="list">
          {relatedPlugins.map(entry => <li key={entry.guideSlug}>
            <a href={`/plugins/${entry.guideSlug}`}>
              <PluginIcon slug={entry.slug} icon={entry.icon} size={22} />
              <span>
                <strong>{entry.title}</strong>
                {entry.description && <span className="related-plugin-description">{entry.description}</span>}
              </span>
            </a>
          </li>)}
        </ul>
      </section>}
    </aside>
  </ProjectLayout>
}
