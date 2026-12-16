import type { ComponentType } from 'react'
import { DocsMarkdown } from '../components/DocsMarkdown'
import electronIpc from './docs/guides/electron-ipc.md?raw'
import electronCredentials from './docs/guides/electron-credentials.md?raw'
import localFirst from './docs/guides/local-first-electron.md?raw'
import electronAiApps from './docs/guides/electron-ai-apps.md?raw'
import dynamodb from './docs/guides/dynamodb.md?raw'
import Markdown, { defaultUrlTransform } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import packageSnapshot from '../../content/packages.json'
import { source } from '../repository'
import { ApplicationConfiguration } from './docs/ApplicationConfiguration'
import { ApplicationLayouts } from './docs/ApplicationLayouts'
import { ApplicationShells } from './docs/ApplicationShells'
import { AuthoringPlugins } from './docs/AuthoringPlugins'
import { CloudServices } from './docs/CloudServices'
import { ComponentRegistry } from './docs/ComponentRegistry'
import { Controllers } from './docs/Controllers'
import { CoreConcepts } from './docs/CoreConcepts'
import { CustomComponents } from './docs/CustomComponents'
import { DevelopingWithAI } from './docs/DevelopingWithAI'
import { FormsAndControls } from './docs/FormsAndControls'
import { InteractiveViews } from './docs/InteractiveViews'
import { Introduction } from './docs/Introduction'
import { LayoutAndComposition } from './docs/LayoutAndComposition'
import { Models } from './docs/Models'
import { Quickstart } from './docs/Quickstart'
import { Routing } from './docs/Routing'
import { StreamingResponses } from './docs/StreamingResponses'
import { ThemesAndDesignTokens } from './docs/ThemesAndDesignTokens'
import { UILibrary } from './docs/UILibrary'
import { UsingPlugins } from './docs/UsingPlugins'
import { Views } from './docs/Views'
import { LocalDatabases } from './docs/LocalDatabases'
import { RemoteDatabases } from './docs/RemoteDatabases'
import { WorkingWithFiles } from './docs/WorkingWithFiles'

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

type DocTopic = { slug: string; title: string; searchTitle?: string; Page?: ComponentType; markdown?: string }

const docSections: { id: string; title: string; topics: DocTopic[] }[] = [
  {
    id: 'getting-started',
    title: 'Getting Started',
    topics: [
      { slug: 'introduction', title: 'Introduction', searchTitle: 'Electron framework for React and TypeScript', Page: Introduction },
      { slug: 'core-concepts', title: 'Core Concepts', searchTitle: 'Electron application architecture and MVC', Page: CoreConcepts },
      { slug: 'quickstart', title: 'Quickstart', searchTitle: 'Electron, React, and TypeScript starter kit', Page: Quickstart },
      { slug: 'electron-ipc', title: 'Electron IPC and process communication', markdown: electronIpc },
      { slug: 'developing-with-ai', title: 'Developing with AI', searchTitle: 'Build Electron apps with AI coding agents', Page: DevelopingWithAI },
    ],
  },
  {
    id: 'application-development',
    title: 'Application Development',
    topics: [
      { slug: 'models', title: 'Working with Models', Page: Models },
      { slug: 'controllers', title: 'Controllers and Actions', Page: Controllers },
      { slug: 'routing-and-navigation', title: 'Routing and Navigation', Page: Routing },
      { slug: 'views', title: 'Rendering Views', Page: Views },
      { slug: 'interactive-views', title: 'Interactive Views', Page: InteractiveViews },
      { slug: 'application-layouts', title: 'Application Layouts', searchTitle: 'Desktop application layouts in Electron and React', Page: ApplicationLayouts },
      { slug: 'streaming-responses', title: 'Streaming Responses', Page: StreamingResponses },
      { slug: 'application-configuration', title: 'Application Configuration', Page: ApplicationConfiguration },
    ],
  },
  {
    id: 'user-interfaces',
    title: 'User Interfaces',
    topics: [
      { slug: 'ui-library', title: 'The UI Library', searchTitle: 'React UI components for Electron apps', Page: UILibrary },
      { slug: 'layout-and-composition', title: 'Layout and Composition', Page: LayoutAndComposition },
      { slug: 'application-shells', title: 'Application Shells', searchTitle: 'Application shells and navigation for Electron', Page: ApplicationShells },
      { slug: 'forms-and-controls', title: 'Forms and Controls', searchTitle: 'React forms and interactive controls for Electron', Page: FormsAndControls },
      { slug: 'custom-components', title: 'Custom Components', Page: CustomComponents },
      { slug: 'component-registry', title: 'The Component Registry', Page: ComponentRegistry },
      { slug: 'themes-and-design-tokens', title: 'Themes and Design Tokens', searchTitle: 'Desktop application theming with Electron and React', Page: ThemesAndDesignTokens },
    ],
  },
  {
    id: 'data-and-storage',
    title: 'Data and Storage',
    topics: [
      { slug: 'local-first-electron', title: 'Build local-first and offline Electron apps', markdown: localFirst },
      { slug: 'working-with-files', title: 'Working with Files', searchTitle: 'Local filesystem access in Electron apps', Page: WorkingWithFiles },
      { slug: 'local-databases', title: 'Local Databases', searchTitle: 'Local databases for Electron with SQLite and DuckDB', Page: LocalDatabases },
      { slug: 'remote-databases', title: 'Remote Databases', searchTitle: 'Remote database integration with Electron', Page: RemoteDatabases },
      { slug: 'cloud-services', title: 'Cloud Services', searchTitle: 'Cloud services and API integrations for Electron', Page: CloudServices },
      { slug: 'dynamodb-with-electron', title: 'Amazon DynamoDB with Electron', markdown: dynamodb },
      { slug: 'electron-credentials', title: 'Secure API keys and credentials in Electron', markdown: electronCredentials },
      { slug: 'electron-ai-apps', title: 'Build desktop AI applications with Electron', markdown: electronAiApps },
    ],
  },
  {
    id: 'plugins',
    title: 'Plugins',
    topics: [
      { slug: 'using-plugins', title: 'Using Plugins', Page: UsingPlugins },
      { slug: 'developing-plugins', title: 'Authoring Plugins', Page: AuthoringPlugins },
    ],
  },
]

export const docTopics = docSections.flatMap(section => section.topics)

export const packageSlug = (entry: PackageEntry) => entry.name.slice(entry.name.lastIndexOf('/') + 1)
export const packageUrl = (entry: PackageEntry) => `/docs/${packageSlug(entry)}`
const packageSource = (entry: PackageEntry) => `${source}/tree/main/${entry.path}`

function PackageDocs({ entry }: { entry: PackageEntry }) {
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

  return <div className="prose">
    <a className="docs-back" href="/docs/packages">All packages</a>
    <h1 id="docs-title">{entry.name}</h1>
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
  </div>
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

export function Docs({ entry, topic }: { entry?: PackageEntry; topic?: DocTopic }) {
  const TopicPage = topic?.Page
  const activeSection = docSections.find(section => topic && section.topics.includes(topic))?.id

  return <div className="home">
    <article className="site-container examples-page docs-layout" aria-labelledby="docs-title">
      <nav className="docs-tree" aria-label="Documentation">
        <ul>
          {docSections.map(section => {
            const active = section.id === activeSection
            return <li key={section.id}>
              <details key={String(active)} open={active}>
                <summary>{section.title}</summary>
                <ul className="project-sidebar-links">
                  {section.topics.map(item => <li key={item.slug}>
                    <a href={item.slug === 'introduction' ? '/docs' : `/docs/${item.slug}`} aria-current={item === topic ? 'page' : undefined}>{item.title}</a>
                  </li>)}
                </ul>
              </details>
            </li>
          })}
          <li>
            <details key={String(!topic)} open={!topic}>
              <summary>Packages</summary>
              <ul className="project-sidebar-links">
                <li><a href="/docs/packages" aria-current={!topic && !entry ? 'page' : undefined}>All packages</a></li>
                {packages.map(item => <li key={item.name}>
                  <a href={packageUrl(item)} aria-current={item === entry ? 'page' : undefined}>{item.name}</a>
                </li>)}
              </ul>
            </details>
          </li>
        </ul>
      </nav>
      <div className="article-content docs-content">
        {topic ? <div className="prose">
          <h1 id="docs-title">{topic.searchTitle ?? topic.title}</h1>
          {TopicPage ? <TopicPage /> : topic.markdown ? <DocsMarkdown>{topic.markdown}</DocsMarkdown> : null}
        </div> : entry ? <PackageDocs entry={entry} /> : <div>
          <h1 id="docs-title">Package docs</h1>
          <ul className="link-list">
            {packages.map(item => <li key={item.name}>
              <a href={packageUrl(item)}>{item.name}</a>
              <span>{item.version}</span>
            </li>)}
          </ul>
        </div>}
      </div>
    </article>
  </div>
}
