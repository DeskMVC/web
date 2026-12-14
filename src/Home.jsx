import {
  ArrowRight, Check, CodeXml, Database, ExternalLink,
  FileText, Layers, MessageCircle, Monitor, Star, Workflow,
} from 'lucide-react'
import blueprint from './assets/blueprint.webp'
import blogController from './assets/blog-controller.png'
import './home.css'

export const source = 'https://github.com/DeskMVC/dev'

const features = [
  [Database, 'Models', 'Encapsulate your business logic and manage access to data, files and platform services.'],
  [Monitor, 'Views', 'Build interactive application interfaces with React and TypeScript.'],
  [Workflow, 'Controllers', 'Handle application actions, coordinate models and deliver data to views.'],
  [CodeXml, 'Local Stack', 'Develop with TypeScript, React and Electron using familiar tools and the modern JavaScript ecosystem.'],
]

const examples = [
  [MessageCircle, 'Greeting', 'greeting', 'Follow a request from a React view through a controller and model.'],
  [FileText, 'Notes Workspace', 'notes-workspace', 'Load and save local Markdown files from an editor.'],
  [Database, 'Todo DB SQLite', 'todo-db-sqlite', 'Manage tasks stored in a local SQLite database.'],
]

function Brand() {
  return <a className="site-brand" href="#/">
    <Layers aria-hidden="true" /> DeskMVC
  </a>
}

function SiteLinks({ section }) {
  return <>
    <a href="#/docs" aria-current={section === 'docs' ? 'location' : undefined}>Docs</a>
    <a href="#/examples">Examples</a>
    <a href="#/architecture">Architecture</a>
    <a href="#/blog" aria-current={section === 'blog' ? 'location' : undefined}>Blog</a>
    <a href={source}>GitHub <ExternalLink size={14} aria-hidden="true" /></a>
  </>
}

export function SiteHeader({ section }) {
  return <header className="site-bar">
    <div className="site-container site-bar-inner">
      <Brand />
      <nav aria-label="Main navigation"><SiteLinks section={section} /></nav>
      <a className="star-link" href={source}><Star size={15} fill="currentColor" aria-hidden="true" /> Star</a>
    </div>
  </header>
}

export function SiteFooter() {
  return <footer className="site-bar site-footer">
    <div className="site-container site-bar-inner">
      <Brand />
      <nav aria-label="Footer navigation"><SiteLinks /></nav>
      <a className="license-link" href="./LICENSE">MIT License</a>
    </div>
  </footer>
}

function GetStarted() {
  return <a className="home-button" href={`${source}#examples`}>Get Started <ArrowRight size={19} aria-hidden="true" /></a>
}

function CodePreview() {
  return <a className="code-window" href="https://github.com/DeskMVC/core/blob/main/examples/blog/app/controllers/posts/posts.controller.ts">
    <img src={blogController} alt="View the Blog example’s PostsController source, shown alongside its project file tree" width="1681" height="936" />
  </a>
}

export function Home() {
  return <div className="home">
    <section className="home-hero">
      <div className="site-container hero-inner">
        <div className="hero-copy">
          <h1>Full-stack development for the desktop.</h1>
          <p>Build desktop applications with the architecture and tools you already know. DeskMVC brings together TypeScript, React and Electron in a minimal Model-View-Controller framework.</p>
          <div className="hero-actions">
            <GetStarted />
            <a className="home-button outline-button" href={source}>View on GitHub <ExternalLink size={17} aria-hidden="true" /></a>
          </div>
          <ul className="hero-meta" aria-label="Website license and framework technologies">
            <li><a href="./LICENSE">MIT License</a></li><li>TypeScript</li><li>Electron</li><li>React</li>
          </ul>
        </div>
        <div className="hero-art" aria-hidden="true"><img src={blueprint} alt="" width="1200" height="800" /></div>
      </div>
    </section>

    <div className="site-container home-body">
      <ul className="feature-grid" aria-label="DeskMVC features">
        {features.map(([Icon, title, description]) => <li key={title}>
          <Icon aria-hidden="true" />
          <h2>{title}</h2>
          <p>{description}</p>
        </li>)}
      </ul>

      <section id="architecture" className="architecture" aria-labelledby="architecture-title" tabIndex={-1}>
        <CodePreview />
        <div>
          <h2 id="architecture-title">Welcome to the local stack.</h2>
          <p>Everything you know and love about full-stack web development, without the web server. Build complete desktop applications using familiar architectural patterns, modern development tools and the JavaScript ecosystem.</p>
          <ul className="architecture-list">
            <li><Check aria-hidden="true" /> Create and build your first desktop application in 15 minutes.</li>
            <li><Check aria-hidden="true" /> Develop your entire application in TypeScript and React.</li>
            <li><Check aria-hidden="true" /> Work directly with local files, databases and native services.</li>
            <li><Check aria-hidden="true" /> Integrate AI models, APIs and external services.</li>
            <li><Check aria-hidden="true" /> Distribute standalone applications for macOS, Windows and Linux.</li>
          </ul>
        </div>
      </section>

      <section className="foundation" aria-labelledby="foundation-title">
        <Layers aria-hidden="true" />
        <h2 id="foundation-title">The right foundation for real tools.</h2>
        <p>Build data tools, internal utilities, content management systems and AI applications with a desktop runtime and a familiar web stack.</p>
      </section>

      <section id="examples" className="home-examples" aria-labelledby="examples-title" tabIndex={-1}>
        <div className="examples-heading">
          <h2 id="examples-title">Example Applications</h2>
          <a href={`${source}/tree/main/examples`}>View all examples <ArrowRight size={18} aria-hidden="true" /></a>
        </div>
        <div className="example-grid">
          {examples.map(([Icon, title, slug, description]) => <article key={slug}>
            <a href={`${source}/tree/main/examples/${slug}`} className="example-card">
              <h3><Icon aria-hidden="true" /> {title}</h3>
              <p>{description}</p>
            </a>
          </article>)}
        </div>
      </section>
    </div>

    <section className="home-cta" aria-labelledby="cta-title">
      <div className="site-container">
        <h2 id="cta-title">Get started in minutes.</h2>
        <p>Clone the repo and run an example to build your first app.</p>
        <GetStarted />
      </div>
    </section>
  </div>
}
