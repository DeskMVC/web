import {
  ArrowRight, ChartColumn, Database, ExternalLink, FileText, Image, LayoutDashboard, MessageCircle,
  PanelsTopLeft, PenLine, Terminal,
} from 'lucide-react'
import { CodeBlock } from '../components/CodeBlock'
import { ExampleSection } from '../components/ExampleSection'
import { ProjectLayout } from '../components/ProjectLayout'
import { GreetingGuide } from './GreetingGuide'
import { NotesWorkspaceGuide } from './NotesWorkspaceGuide'
import { TodoDatabaseGuide } from './TodoDatabaseGuide'
import { LayoutsGuide } from './LayoutsGuide'
import { UIWorkbenchGuide } from './UIWorkbenchGuide'
import { BlogExampleGuide } from './BlogExampleGuide'
import greetingScreenshot from '../assets/greeting.webp?url'
import notesScreenshot from '../assets/notes-workspace.webp?url'
import todoScreenshot from '../assets/todo-database.webp?url'
import layoutsScreenshot from '../assets/layouts.webp?url'
import workbenchScreenshot from '../assets/ui-workbench.webp?url'
import blogScreenshot from '../assets/blog-example.webp?url'
import chartGalleryScreenshot from '../assets/chart-gallery.webp?url'
import openAIChatScreenshot from '../assets/openai-chat.webp?url'

const coreSource = 'https://github.com/DeskMVC/core'
const examplesSource = `${coreSource}/tree/main/examples`

export const examples = [
  [MessageCircle, 'Greeting', 'greeting', 'Start an Electron app with React and TypeScript using DeskMVC’s Greeting example. In about 20 lines of code, you have a complete MVC application built with TypeScript, React and Electron. This example introduces the fundamental architecture of DeskMVC, demonstrating how models, views and controllers work together to provide a foundation for building more sophisticated desktop applications.'],
  [FileText, 'Notes Workspace', 'notes-workspace', "Build an Electron Markdown editor with React and save notes on the local filesystem. It demonstrates how to use DeskMVC’s workspace plugin to create, read, update and delete files on the local filesystem. Each note is saved as a Markdown file in the application's workspace, eliminating the need for a database."],
  [Database, 'Todo Database', 'todo-db-sqlite', 'Build a desktop task list with Electron, React, and SQLite. Add, complete, or delete tasks and see how DeskMVC connects React views and controller actions to persistent data through its SQLite plugin.'],
  [PenLine, 'Blog', 'blog', 'Use Electron to write, edit, and manage Markdown posts in a local workspace. It demonstrates how multiple controllers share a common model and store application data in a local workspace.'],
  [PanelsTopLeft, 'UI Workbench', 'ui-workbench', 'Explore React UI components for Electron through interactive previews and complete desktop layouts. Explore the available components, test their behavior, and see how they can be composed to build desktop applications.'],
  [ChartColumn, 'Chart Gallery', 'chart-gallery', 'Build an Electron dashboard with interactive line, bar, doughnut, and pie charts in React. Use the sidebar to open each chart and change the weekly range to see React update the data.'],
  [MessageCircle, 'OpenAI Chat', 'openai-chat', 'Build an AI chat app with Electron and React. Send prompts to OpenAI and reopen conversation history from local SQLite storage. The example uses the shared DeskMVC prompt for composing messages.'],
  [LayoutDashboard, 'Layouts', 'layouts', 'Build Electron application shells with shared React layouts and controller-specific navigation. This example uses a simple administration app with a common layout for the Dashboard, Members and Activity sections and a separate layout for Settings. You can define reusable layouts in React and assign them to different areas of your application.'],
] as const

type Example = (typeof examples)[number]

type Screenshot = {
  src: string
  width: number
  height: number
  alt: string
  objectPosition?: string
  zoom?: number
  zoomOrigin?: string
}

const screenshots: Partial<Record<Example[2], Screenshot>> = {
  greeting: {
    src: greetingScreenshot,
    width: 1536,
    height: 1024,
    alt: 'The Greeting app window displaying Hello, DeskMVC! against a forest desktop background.',
  },
  'notes-workspace': {
    src: notesScreenshot,
    width: 2000,
    height: 1458,
    alt: 'The Notes Workspace app showing three saved notes beside the Markdown editor.',
    objectPosition: 'center 95%',
    zoom: 1.28,
    zoomOrigin: '60% center',
  },
  'todo-db-sqlite': {
    src: todoScreenshot,
    width: 2000,
    height: 1394,
    alt: 'The Todo Database window showing a new-task field and two tasks, one marked complete.',
    zoom: 1.26,
    zoomOrigin: '44% center',
  },
  layouts: {
    src: layoutsScreenshot,
    width: 2000,
    height: 1464,
    alt: 'The Layouts administration dashboard showing workspace navigation, member counts, and recent activity.',
    objectPosition: 'center 63%',
  },
  'ui-workbench': {
    src: workbenchScreenshot,
    width: 1946,
    height: 1564,
    alt: 'The UI Workbench showing Button selected, with its live preview and controls for label, size, and variant.',
    objectPosition: 'center 40%',
  },
  'chart-gallery': {
    src: chartGalleryScreenshot,
    width: 2000,
    height: 1474,
    alt: 'The Chart Gallery dashboard with four support ticket charts and a sidebar for individual charts.',
  },
  'openai-chat': {
    src: openAIChatScreenshot,
    width: 1936,
    height: 1456,
    alt: 'The OpenAI Chat window showing saved threads, a Markdown reply, and the prompt with model and reasoning selectors and a Send icon.',
    objectPosition: 'center 40%',
  },
  blog: {
    src: blogScreenshot,
    width: 2000,
    height: 1360,
    alt: 'The Blog Posts view showing a rendered Markdown post above a list of collapsed posts.',
    zoom: 1.1,
    zoomOrigin: '20% 60%',
  },
}

export const exampleSource = (slug: string) => `${examplesSource}/${slug}`

function ExampleScreenshot({ slug }: { slug: Example[2] }) {
  const screenshot = screenshots[slug]
  if (screenshot) {
    const { objectPosition, zoom, zoomOrigin, ...image } = screenshot
    return <div className="screenshot-frame">
      <img
        {...image}
        className="example-screenshot"
        style={{ objectPosition, transform: zoom ? `scale(${zoom})` : undefined, transformOrigin: zoomOrigin }}
      />
    </div>
  }

  return <div className="screenshot-placeholder">
    <Image size={28} aria-hidden="true" />
    <span>Screenshot placeholder</span>
  </div>
}

function SourceLink({ slug, title }: { slug: string; title: string }) {
  return <a className="project-action" href={exampleSource(slug)} aria-label={`Source for ${title}`}>
    Source <ExternalLink size={15} aria-hidden="true" />
  </a>
}

function ExampleSidebar({ slug, title }: { slug: Example[2]; title: string }) {
  const pickerOutput = [
    '$ pnpm cli example',
    '',
    '? Choose an example to build and run',
    ...examples.map(([, , id]) => id).sort().map(id => `${id === slug ? '❯' : ' '} ${id}`),
    '',
    '↑↓ navigate · ↵ select',
  ].join('\n')

  return <aside className="project-sidebar" aria-label={`${title} resources`}>
    <a className="project-action primary-project-action project-source" href={exampleSource(slug)}>
      <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M8 0C3.58 0 0 3.58 0 8a8 8 0 0 0 5.47 7.59c.4.07.55-.17.55-.38v-1.49c-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.65 7.65 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
      </svg>
      View Source
    </a>

    <section className="project-sidebar-panel" aria-labelledby="quickstart-title">
      <h2 id="quickstart-title"><Terminal size={18} aria-hidden="true" /> Quickstart</h2>
      <h3>Get the source</h3>
      <CodeBlock code={`git clone ${coreSource}.git`} language="bash" />
      <h3>Install dependencies</h3>
      <CodeBlock code={'cd ./core\npnpm install'} language="bash" />
      <h3>Run the example</h3>
      <CodeBlock code={pickerOutput} language="plain" />
    </section>

    <nav className="project-sidebar-panel" aria-labelledby="other-examples-title">
      <h2 id="other-examples-title">Other examples</h2>
      <ul className="project-sidebar-links">
        {examples.filter(([, , otherSlug]) => otherSlug !== slug).map(([Icon, name, otherSlug]) => <li key={otherSlug}>
          <a href={`/examples/${otherSlug}`}><Icon size={16} aria-hidden="true" /> {name}</a>
        </li>)}
      </ul>
    </nav>
  </aside>
}

export function Examples() {
  return <div className="home">
    <section className="site-container examples-page" aria-labelledby="examples-page-title">
      <h1 id="examples-page-title">Example Applications</h1>
      <ul className="example-grid examples-list">
        {examples.map(([, title, slug, description]) => <li key={slug}>
          <article className="catalog-card">
            <ExampleScreenshot slug={slug} />
            <div className="catalog-card-copy">
              <h2>{title}</h2>
              <p>{description}</p>
              <div className="project-actions">
                <a className="project-action primary-project-action" href={`/examples/${slug}`} aria-label={`View project for ${title}`}>
                  View Project <ArrowRight size={15} aria-hidden="true" />
                </a>
                <SourceLink slug={slug} title={title} />
              </div>
            </div>
          </article>
        </li>)}
      </ul>
    </section>
  </div>
}

export const exampleSearchTitles: Partial<Record<string, string>> = {
  greeting: 'Hello World in Electron, React, and TypeScript',
  'notes-workspace': 'Electron Markdown editor with local files',
  'todo-db-sqlite': 'Electron, React, and SQLite task app',
  blog: 'Desktop Markdown content manager with Electron',
  'ui-workbench': 'Electron React UI workbench',
  'chart-gallery': 'Electron dashboard with React charts',
  'openai-chat': 'OpenAI chat app with Electron and React',
  layouts: 'Electron layouts and navigation with React',
}

export function ExampleProject({ example: [, title, slug, description] }: { example: Example }) {
  return <ProjectLayout titleId="project-title">
    <div className="project-detail">
      <a href="/examples">All examples</a>
      <ExampleSection title={exampleSearchTitles[slug] ?? title} headingLevel={1} headingId="project-title" screenshot={<ExampleScreenshot slug={slug} />}>
        <p>{description}</p>
      </ExampleSection>
    </div>
    <ExampleSidebar title={title} slug={slug} />
    {slug === 'greeting' && <GreetingGuide />}
    {slug === 'notes-workspace' && <NotesWorkspaceGuide />}
    {slug === 'todo-db-sqlite' && <TodoDatabaseGuide />}
    {slug === 'layouts' && <LayoutsGuide />}
    {slug === 'ui-workbench' && <UIWorkbenchGuide />}
    {slug === 'blog' && <BlogExampleGuide />}
    {slug === 'openai-chat' && <ExampleSection title="Run OpenAI Chat"
      snippet={{ code: 'pnpm --filter @deskmvc/openai-chat dev', language: 'bash' }}>
      <p>From the Core checkout, run this command after installing workspace dependencies. The <a href="/plugins/openai">OpenAI plugin</a> uses <code>OPENAI_API_KEY</code> when it is set. Otherwise it retrieves the key from the system keychain and opens a masked prompt if the key is missing.</p>
      <p>The prompt starts at two rows and grows with your draft. Model and reasoning selectors sit on the left of the toolbar, with the Send icon on the right. Press Enter to send or Shift+Enter to insert a newline. Menus near the bottom of the window open upward.</p>
      <p>SQLite saves completed exchanges locally in <code>data/chat.sqlite</code>. Use the thread menu to summarize or delete a saved conversation. The <a href="/docs/electron-ai-apps">desktop AI architecture guide</a> explains which data each action sends to OpenAI.</p>
    </ExampleSection>}
    {slug === 'chart-gallery' && <ExampleSection title="Run Chart Gallery"
      snippet={{ code: 'pnpm --filter @deskmvc/chart-gallery dev', language: 'bash' }}>
      <p>From the Core checkout, run this command after installing workspace dependencies.</p>
      <p>The example uses the <a href="/plugins/ui-charts">React Charts plugin</a> to turn sample data from a controller into responsive canvas charts. See the <a href="/docs/themes-and-design-tokens">theming guide</a> for styling a dashboard alongside the rest of the application.</p>
    </ExampleSection>}
  </ProjectLayout>
}
