import { ExternalLink } from 'lucide-react'
import Markdown, { defaultUrlTransform } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import catalog from '../../content/plugins.json'
import { CodeBlock } from '../components/CodeBlock'
import { ProjectLayout } from '../components/ProjectLayout'
import { integrationGuides } from './pluginGuides'
import type { Plugin } from './Plugins'

export function PluginDetail({ plugin }: { plugin: Plugin }) {
  const guide = integrationGuides[plugin.slug]
  const revision = catalog.revision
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
        <h1 id="plugin-title">{guide?.title ?? plugin.title}</h1>
        <p><code>{plugin.name}</code> · {plugin.category} · {plugin.version}</p>
        {(guide?.description || plugin.description) && <p>{guide?.description || plugin.description}</p>}
        {guide && <section aria-labelledby="plugin-use-case-title">
          <h2 id="plugin-use-case-title">When to use it</h2>
          <p>{guide.useCase}</p>
        </section>}

        {(plugin.install || plugin.usage || plugin.setup) && <section aria-labelledby="plugin-usage-title">
          <h2 id="plugin-usage-title">Installation and configuration</h2>
          {plugin.install && <CodeBlock code={plugin.install} language="bash" />}
          {plugin.setup && <Markdown urlTransform={readmeUrl}>{plugin.setup}</Markdown>}
          {plugin.usage && <>
            <h3 id="plugin-code-example">TypeScript example</h3>
            <CodeBlock code={plugin.usage} language="typescript" />
          </>}
        </section>}

        {guide?.links && <section aria-labelledby="plugin-related-title">
          <h2 id="plugin-related-title">Related guides and examples</h2>
          <ul>{guide.links.map(link => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}</ul>
        </section>}
        {plugin.slug === 'ui-charts' && <p>See the React reference for <a href="/docs/components/line-chart">LineChart</a>, <a href="/docs/components/bar-chart">BarChart</a>, <a href="/docs/components/pie-chart">PieChart</a>, and <a href="/docs/components/doughnut-chart">DoughnutChart</a>.</p>}
        <section aria-labelledby="plugin-readme-title">
          <h2 id="plugin-readme-title">Package reference</h2>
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
    </aside>
  </ProjectLayout>
}

