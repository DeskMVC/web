import { ExternalLink, Layers, Star } from 'lucide-react'
import { source } from '../repository'

function Brand() {
  return <a className="site-brand" href="#/">
    <Layers aria-hidden="true" /> DeskMVC
  </a>
}

function SiteLinks({ section }: { section?: string }) {
  return <>
    <a href="#/docs" aria-current={section === 'docs' ? 'location' : undefined}>Docs</a>
    <a href="#/examples" aria-current={section === 'examples' ? 'page' : undefined}>Examples</a>
    <a href="#/architecture">Architecture</a>
    <a href="#/blog" aria-current={section === 'blog' ? 'location' : undefined}>Blog</a>
    <a href={source}>GitHub <ExternalLink size={14} aria-hidden="true" /></a>
  </>
}

export function SiteHeader({ section }: { section: string | undefined }) {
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
