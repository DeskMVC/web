import {
  ArrowRight, Braces, Check, CodeXml, Command, Copy, Database, ExternalLink,
  FileCode, Folder, Layers, List, Monitor, Palette, PanelsTopLeft, Table2, Terminal,
} from 'lucide-react'
import { useRef, useState } from 'react'
import Markdown from 'react-markdown'
import { CodeBlock } from '../components/CodeBlock'
import { source } from '../repository'
import blueprint from '../assets/architecture-blueprint.webp'
import dataManagement from '../assets/data-management.webp'
import greeting from '../assets/greeting.webp'
import notesWorkspace from '../assets/notes-workspace.webp'
import workbench from '../assets/ui-workbench.webp'
import { posts } from './Blog'

const benefits = [
  [Layers, 'A complete application architecture', 'Models, controllers, views, routing and layouts. Already connected.'],
  [PanelsTopLeft, 'Desktop-first components', 'Application shells, resizable panels, data grids and command palettes.'],
  [Database, 'Connected to everything', 'Local files, databases, cloud services and extensible plugins.'],
  [Braces, 'Built for AI-assisted development', 'Predictable conventions, reusable components and a discoverable architecture.'],
] as const

const controllerCode = `import type { Request, Response }
  from "@deskmvc/mvc";
import { createGreeting }
  from "../../models/greeting.ts";

export default class IndexController {
  indexAction(
    _req: Request,
    res: Response,
  ) {
    res.send({
      message: createGreeting(),
    });
  }
}`

const viewCode = `import { Heading }
  from "@deskmvc/ui";

export default function Home(
  { message }: { message: string }
) {
  return <Heading level={1}>
    {message}
  </Heading>;
}`

const uiTopics = [
  [PanelsTopLeft, 'Application Shell', '#/docs/application-shells'],
  [Table2, 'Data Grids', '#/examples/ui-workbench'],
  [List, 'Forms', '#/docs/forms-and-controls'],
  [Layers, 'Layouts', '#/docs/layout-and-composition'],
  [Command, 'Command Palette', '#/docs/application-shells#adding-a-command-palette'],
  [Palette, 'Themes', '#/docs/themes-and-design-tokens'],
] as const

const showcase = [
  {
    title: 'Notes Workspace',
    Icon: Layers,
    description: 'Browse, create and edit Markdown notes in a local workspace.',
    image: notesWorkspace,
    width: 2000,
    height: 1458,
    alt: 'Markdown editor with saved notes in the navigation sidebar',
    href: '#/examples/notes-workspace',
  },
  {
    title: 'UI Workbench',
    Icon: PanelsTopLeft,
    description: 'Explore components, change their properties live and try complete layouts with shared theme tokens.',
    image: workbench,
    width: 1946,
    height: 1564,
    alt: 'UI Workbench showing a live Button preview with configurable properties',
    href: '#/examples/ui-workbench',
  },
  {
    title: 'Data Management',
    Icon: Database,
    description: 'Filter and sort sample project records, select a row and inspect its details.',
    image: dataManagement,
    width: 1200,
    height: 660,
    alt: 'Workbench data management layout with a sortable project grid and row inspector',
    href: '#/examples/ui-workbench',
  },
] as const

const startCommand = 'npx @deskmvc/cli new my-desktop-app'

function StartBanner() {
  const command = useRef<HTMLElement>(null)
  const [copyStatus, setCopyStatus] = useState('')

  async function copyCommand() {
    try {
      await navigator.clipboard.writeText(startCommand)
      setCopyStatus('Command copied')
    } catch {
      const selection = window.getSelection()
      if (selection && command.current) {
        const range = document.createRange()
        range.selectNodeContents(command.current)
        selection.removeAllRanges()
        selection.addRange(range)
      }
      setCopyStatus('Command selected. Copy it with your keyboard.')
    }
  }

  return <section className="site-container start-showcase" aria-labelledby="cta-title">
    <div className="start-banner">
      <Terminal className="start-icon" aria-hidden="true" />
      <div>
        <h2 id="cta-title">Get started in minutes.</h2>
        <p>Create a project with the DeskMVC CLI and open it in Electron.</p>
      </div>
      <div className="start-command">
        <code ref={command}>{startCommand}</code>
        <button type="button" onClick={copyCommand} aria-label="Copy Quickstart command">
          {copyStatus === 'Command copied' ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
        </button>
        <span className="start-copy-status" role="status">{copyStatus}</span>
      </div>
      <a className="home-button" href="#/docs/quickstart">Get Started <ArrowRight size={17} aria-hidden="true" /></a>
    </div>
  </section>
}

export function Home() {
  const featuredPost = posts.find(post => post.slug === '2026-12-15-open-source-open-development') ?? posts[0]

  return <div className="home landing">
    <section className="home-hero">
      <div className="site-container hero-inner">
        <div className="hero-copy">
          <h1>Full-stack development for the desktop.</h1>
          <p>Build powerful desktop applications with TypeScript, React and Electron. A complete MVC framework with a native desktop UI library, extensible plugins and first-class support for AI-assisted development.</p>
          <div className="hero-actions">
            <a className="home-button" href="#/docs/quickstart">Get Started <ArrowRight size={19} aria-hidden="true" /></a>
            <a className="home-button outline-button" href={source}>View on GitHub <ExternalLink size={17} aria-hidden="true" /></a>
          </div>
          <p className="hero-license"><a href="#/license">Open source · MIT License</a></p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <img src={blueprint} alt="" width={1536} height={1024} fetchPriority="high" />
        </div>
      </div>
    </section>

    <div className="site-container">
      <ul className="feature-grid" aria-label="DeskMVC developer benefits">
        {benefits.map(([Icon, title, description]) => <li key={title}>
          <Icon aria-hidden="true" />
          <h2>{title}</h2>
          <p>{description}</p>
        </li>)}
      </ul>

      <section id="architecture" className="landing-section landing-architecture" aria-labelledby="architecture-title" tabIndex={-1}>
        <div className="landing-heading">
          <h2 id="architecture-title">From controller to application.</h2>
          <p>The controller sends a message with <code>res.send()</code>. DeskMVC resolves the view and delivers that message as a React prop inside Electron.</p>
        </div>
        <div className="controller-flow">
          <figure>
            <figcaption><FileCode aria-hidden="true" /><div><strong>Controller</strong><code>index.controller.ts</code></div></figcaption>
            <CodeBlock code={controllerCode} language="typescript" />
            <ArrowRight className="flow-arrow" aria-hidden="true" />
          </figure>
          <figure>
            <figcaption><CodeXml aria-hidden="true" /><div><strong>View (React)</strong><code>index.tsx</code></div></figcaption>
            <CodeBlock code={viewCode} language="tsx" />
            <ArrowRight className="flow-arrow" aria-hidden="true" />
          </figure>
          <figure>
            <figcaption><Monitor aria-hidden="true" /><div><strong>The result</strong><span>Running in Electron</span></div></figcaption>
            <div className="flow-result">
              <img src={greeting} alt="The Greeting desktop application displaying Hello, DeskMVC!" width={1536} height={1024} loading="lazy" />
            </div>
          </figure>
        </div>
        <a className="landing-link" href="#/examples/greeting">Explore the Greeting example <ArrowRight size={17} aria-hidden="true" /></a>
      </section>
    </div>

    <section className="landing-section landing-dark ui-showcase" aria-labelledby="ui-title">
      <div className="site-container">
        <div className="landing-heading">
          <h2 id="ui-title">Everything a desktop application needs.</h2>
          <p>Build desktop interfaces from <code>@deskmvc/ui</code> components. The Workbench lets you try them with live controls and see how they fit together in complete layouts.</p>
        </div>
        <div className="ui-showcase-grid">
          <figure className="workbench-preview">
            <div className="workbench-window">
              <div className="workbench-titlebar" aria-hidden="true"><span /><span /><span /><strong>DeskMVC UI Workbench</strong></div>
              <img src={dataManagement} alt="UI Workbench Data Management layout showing project navigation, a sortable table and a record inspector" width={1200} height={660} loading="lazy" />
            </div>
            <figcaption>UI Workbench</figcaption>
          </figure>
          <div className="component-preview">
            <ul className="component-topics">
              {uiTopics.map(([Icon, label, href]) => <li key={label}>
                <a href={href}><Icon aria-hidden="true" />{label}</a>
              </li>)}
            </ul>
            <a className="landing-link" href="#/docs/ui-library">Explore the UI library <ArrowRight size={17} aria-hidden="true" /></a>
          </div>
        </div>
      </div>
    </section>

    <section id="examples" className="site-container landing-section" aria-labelledby="examples-title" tabIndex={-1}>
      <div className="landing-heading landing-heading-row">
        <h2 id="examples-title">Example applications</h2>
        <a className="landing-link" href="#/examples">View all examples <ArrowRight size={17} aria-hidden="true" /></a>
      </div>
      <div className="example-grid landing-examples">
        {showcase.map(({ title, Icon, description, image, width, height, alt, href }) => <article className="application-card" key={title}>
          <a href={href} className="application-card-link">
            <div className="application-card-image">
              <img src={image} alt={alt} width={width} height={height} loading="lazy" />
            </div>
            <div className="application-card-copy">
              <h3><Icon size={22} aria-hidden="true" />{title}</h3>
              <div><p>{description}</p><ArrowRight size={19} aria-hidden="true" /></div>
            </div>
          </a>
          {title === 'Data Management' && <a className="landing-link application-card-related" href="#/examples/todo-db-sqlite">See SQLite connectivity in Todo Database <ArrowRight size={16} aria-hidden="true" /></a>}
        </article>)}
      </div>
    </section>

    <section className="landing-section landing-dark agent-showcase" aria-labelledby="agent-title">
      <div className="site-container landing-split">
        <div className="landing-heading">
          <h2 id="agent-title">Designed for developers. Understood by agents.</h2>
          <p>DeskMVC’s conventions give a coding agent a clear place to put business logic, connect an action and render a view.</p>
          <ul className="agent-resources">
            <li><Check aria-hidden="true" /><span><strong>Predictable project structure.</strong> Routes map to controllers and matching React views.</span></li>
            <li><Check aria-hidden="true" /><span><strong>Documented plugins.</strong> Agents can follow examples for files, databases and cloud services. <a href="#/plugins">Browse plugins</a></span></li>
            <li><Check aria-hidden="true" /><span><strong>Component registry.</strong> Agents can look up props, defaults and composition rules. <a href="#/docs/component-registry">Read the registry guide</a></span></li>
          </ul>
          <a className="landing-link" href="#/docs/developing-with-ai">Developing with AI <ArrowRight size={17} aria-hidden="true" /></a>
        </div>
        <figure className="agent-tree">
          <figcaption><i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" /><strong>DeskMVC project structure</strong></figcaption>
          <ul>
            <li><Folder aria-hidden="true" />app/
              <ul>
                <li><Folder aria-hidden="true" />controllers/
                  <ul>
                    <li><Folder aria-hidden="true" />index/
                      <ul>
                        <li><FileCode aria-hidden="true" />index.controller.ts</li>
                        <li><CodeXml aria-hidden="true" />index.tsx</li>
                      </ul>
                    </li>
                  </ul>
                </li>
                <li><Folder aria-hidden="true" />models/
                  <ul><li><FileCode aria-hidden="true" />greeting.ts</li></ul>
                </li>
                <li><CodeXml aria-hidden="true" />Layout.tsx</li>
              </ul>
            </li>
          </ul>
        </figure>
      </div>
    </section>

    <StartBanner />

    <div className="site-container landing-community">
      {featuredPost && <article className="landing-community-card" aria-labelledby="home-blog-title">
        <h2 id="home-blog-title">{featuredPost.title}</h2>
        <Markdown>{featuredPost.body.split(/\r?\n[\t ]*\r?\n/, 3).join('\n\n')}</Markdown>
        <div className="landing-community-links">
          <a className="landing-link" href={`#/blog/${featuredPost.slug}`} aria-label={`Read more about ${featuredPost.title}`}>
            Read more <ArrowRight size={16} aria-hidden="true" />
          </a>
          <a className="landing-link" href="#/blog">View blog <ArrowRight size={16} aria-hidden="true" /></a>
        </div>
      </article>}
      <section className="landing-community-card landing-reliability" aria-labelledby="home-reliability-title">
        <h2 id="home-reliability-title">Built for reliability</h2>
        <p>Automated tests enforce coverage in continuous integration.</p>
        <dl className="landing-test-metrics">
          {[
            ['Line coverage', '99.38%'],
            ['Branch coverage', '95.43%'],
            ['Function coverage', '99.46%'],
            ['Tests passing', '77/77'],
          ].map(([label, value]) => <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>)}
        </dl>
        <ul className="landing-test-checks">
          {['Coverage enforced', 'TypeScript verified', 'Lockfile verified'].map(check => <li key={check}>
            <Check size={14} aria-hidden="true" /> {check}
          </li>)}
        </ul>
        <p className="landing-test-note">Core test run snapshot. Browser snapshot tests are reported separately.</p>
        <div className="landing-community-links">
          <a className="landing-link" href="https://github.com/DeskMVC/core/tree/main/tests">
            Source and tests <ExternalLink size={14} aria-hidden="true" />
          </a>
          <a className="landing-link" href="https://github.com/DeskMVC/core/actions/workflows/test.yml">
            Continuous integration <ExternalLink size={14} aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  </div>
}
