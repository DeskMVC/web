import { ExternalLink, Star } from 'lucide-react'
import { useLayoutEffect, useRef } from 'react'
import logo from '../assets/deskmvc-logo.png'
import { source } from '../repository'
import { sitePolicies } from '../pages/SitePolicies'
import { ContributePanel } from './ContributePanel'

function Brand() {
  return <a className="site-brand" href="#/">
    <img src={logo} alt="" width={38} height={38} /> DeskMVC
  </a>
}

function SiteLinks({ section }: { section?: string }) {
  return <>
    <a href="#/docs" aria-current={section === 'docs' ? 'location' : undefined}>Docs</a>
    <a href="#/plugins" aria-current={section === 'plugins' ? 'page' : undefined}>Plugins</a>
    <a href="#/examples" aria-current={section === 'examples' ? 'page' : undefined}>Examples</a>
    <a href="#/blog" aria-current={section === 'blog' ? 'location' : undefined}>Blog</a>
    <a href={source}>GitHub <ExternalLink size={14} aria-hidden="true" /></a>
  </>
}

export function SiteHeader({ section }: { section: string | undefined }) {
  const headerRef = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const header = headerRef.current
    if (!header) return

    const rootStyle = document.documentElement.style
    const updateHeight = () => rootStyle.setProperty('--site-header-height', `${header.getBoundingClientRect().height}px`)
    updateHeight()
    const observer = new ResizeObserver(updateHeight)
    observer.observe(header, { box: 'border-box' })

    return () => {
      observer.disconnect()
      rootStyle.removeProperty('--site-header-height')
    }
  }, [])

  return <header className="site-bar site-header" ref={headerRef}>
    <div className="site-container site-bar-inner">
      <Brand />
      <nav aria-label="Main navigation"><SiteLinks section={section} /></nav>
      <div className="site-header-actions">
        <a className="star-link" href={source}><Star size={15} fill="currentColor" aria-hidden="true" /> Star</a>
        <ContributePanel />
      </div>
    </div>
  </header>
}

export function SiteFooter({ route }: { route: string }) {
  return <footer className="site-bar site-footer">
    <div className="site-container">
      <div className="footer-grid">
        <div className="footer-project">
          <Brand />
          <p>An open-source framework for building desktop apps with TypeScript, React and Electron.</p>
        </div>
        <nav aria-label="Build with DeskMVC">
          <h2>Build</h2>
          <a href="#/docs/quickstart">Quickstart</a>
          <a href="#/docs">Documentation</a>
          <a href="#/examples">Example applications</a>
          <a href="#/plugins">Plugin catalog</a>
        </nav>
        <nav aria-label="Open-source project">
          <h2>Project</h2>
          <a href={source}>Source on GitHub <ExternalLink size={14} aria-hidden="true" /></a>
          <a href="#/blog">Blog</a>
          <a href="#/docs/developing-plugins">Authoring plugins</a>
        </nav>
      </div>
      <div className="footer-legal">
        <span>DeskMVC contributors</span>
        <nav className="policy-nav" aria-label="Website policies">
          {sitePolicies.map(({ path, title }) => <a
            key={path}
            href={`#${path}`}
            aria-current={path === route ? 'page' : undefined}
          >{path === '/license' ? 'MIT License' : title}</a>)}
        </nav>
      </div>
    </div>
  </footer>
}
