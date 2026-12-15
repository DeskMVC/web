import { useLayoutEffect, useRef, useState, type ComponentType } from 'react'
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

type DocTopic = { slug: string; title: string; Page?: ComponentType }

const docSections: { id: string; title: string; topics: DocTopic[] }[] = [
  {
    id: 'getting-started',
    title: 'Getting Started',
    topics: [
      { slug: 'introduction', title: 'Introduction', Page: Introduction },
      { slug: 'core-concepts', title: 'Core Concepts', Page: CoreConcepts },
      { slug: 'quickstart', title: 'Quickstart', Page: Quickstart },
      { slug: 'developing-with-ai', title: 'Developing with AI', Page: DevelopingWithAI },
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
      { slug: 'application-layouts', title: 'Application Layouts', Page: ApplicationLayouts },
      { slug: 'streaming-responses', title: 'Streaming Responses', Page: StreamingResponses },
      { slug: 'application-configuration', title: 'Application Configuration', Page: ApplicationConfiguration },
    ],
  },
  {
    id: 'user-interfaces',
    title: 'User Interfaces',
    topics: [
      { slug: 'ui-library', title: 'The UI Library', Page: UILibrary },
      { slug: 'layout-and-composition', title: 'Layout and Composition', Page: LayoutAndComposition },
      { slug: 'application-shells', title: 'Application Shells', Page: ApplicationShells },
      { slug: 'forms-and-controls', title: 'Forms and Controls', Page: FormsAndControls },
      { slug: 'custom-components', title: 'Custom Components', Page: CustomComponents },
      { slug: 'component-registry', title: 'The Component Registry', Page: ComponentRegistry },
      { slug: 'themes-and-design-tokens', title: 'Themes and Design Tokens', Page: ThemesAndDesignTokens },
    ],
  },
  {
    id: 'data-and-storage',
    title: 'Data and Storage',
    topics: [
      { slug: 'working-with-files', title: 'Working with Files', Page: WorkingWithFiles },
      { slug: 'local-databases', title: 'Local Databases', Page: LocalDatabases },
      { slug: 'remote-databases', title: 'Remote Databases', Page: RemoteDatabases },
      { slug: 'cloud-services', title: 'Cloud Services', Page: CloudServices },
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
export const packageUrl = (entry: PackageEntry) => `#/docs/${packageSlug(entry)}`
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
    <a className="docs-back" href="#/docs/packages">All packages</a>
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

type Heading = { id: string; title: string; level: number }

export function Docs({ entry, topic, route, activeHeading }: {
  entry?: PackageEntry
  topic?: DocTopic
  route: string
  activeHeading?: string
}) {
  const TopicPage = topic?.Page
  const content = useRef<HTMLDivElement>(null)
  const [headings, setHeadings] = useState<Heading[]>([])
  const activeSection = docSections.find(section => section.topics.some(item => item === topic))?.id

  useLayoutEffect(() => {
    // Read the rendered headings so JSX pages and Markdown share the same outline.
    const ids = new Set(Array.from(document.querySelectorAll('[id]'), element => element.id))
    const elements = content.current?.querySelectorAll<HTMLHeadingElement>('h2, h3, h4, h5, h6')
    setHeadings(Array.from(elements ?? [], element => {
      const title = element.textContent?.trim() ?? ''
      if (!element.id) {
        const base = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section'
        let id = base
        for (let suffix = 2; ids.has(id); suffix++) id = `${base}-${suffix}`
        element.id = id
        ids.add(id)
      }
      element.tabIndex = -1
      return { id: element.id, title, level: Number(element.tagName[1]) }
    }).filter(heading => heading.title))
  }, [route])

  useLayoutEffect(() => {
    if (!activeHeading || !headings.some(heading => heading.id === activeHeading)) return
    const target = document.getElementById(activeHeading)
    target?.focus({ preventScroll: true })
    target?.scrollIntoView()
  }, [headings, activeHeading])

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
                    <a href={`#/docs/${item.slug}`} aria-current={item === topic ? 'page' : undefined}>{item.title}</a>
                  </li>)}
                </ul>
              </details>
            </li>
          })}
          <li>
            <details key={String(!topic)} open={!topic}>
              <summary>Packages</summary>
              <ul className="project-sidebar-links">
                <li><a href="#/docs/packages" aria-current={!topic && !entry ? 'page' : undefined}>All packages</a></li>
                {packages.map(item => <li key={item.name}>
                  <a href={packageUrl(item)} aria-current={item === entry ? 'page' : undefined}>{item.name}</a>
                </li>)}
              </ul>
            </details>
          </li>
        </ul>
      </nav>
      {headings.length > 0 && <nav className="docs-outline" aria-labelledby="docs-outline-title">
        <h2 id="docs-outline-title">On this page</h2>
        <ul className="project-sidebar-links">
          {headings.map(({ id, title, level }) => <li key={id} style={{ paddingInlineStart: `${(level - 2) * .65}rem` }}>
            <a href={`#${route}#${id}`} aria-current={activeHeading === id ? 'location' : undefined}
              onClick={() => {
                if (activeHeading !== id) return
                const target = document.getElementById(id)
                target?.focus({ preventScroll: true })
                target?.scrollIntoView()
              }}
            >{title}</a>
          </li>)}
        </ul>
      </nav>}
      <div key={route} ref={content} className="article-content docs-content">
        {topic ? <div className="prose">
          <h1 id="docs-title">{topic.title}</h1>
          {TopicPage ? <TopicPage /> : <p>This page is coming soon.</p>}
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
