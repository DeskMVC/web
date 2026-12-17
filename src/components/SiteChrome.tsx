import { ExternalLink, GitPullRequest, MessageCircle, Star } from 'lucide-react'
import { useLayoutEffect, useRef, type Ref } from 'react'
import logo from '../assets/deskmvc-logo.png?url'
import { source } from '../repository'
import { sitePolicies } from '../views/SitePolicies'
import type { ChatUser } from '../firebaseAccount'
import { AccountPopover } from './AccountPopover'
import { GitHubIcon } from './GitHubIcon'

function Brand() {
  return <a className="site-brand" href="/">
    <img src={logo} alt="" width={38} height={38} /> DeskMVC
  </a>
}

function SiteLinks({ section }: { section?: string }) {
  return <>
    <a href="/docs" aria-current={section === 'docs' ? 'location' : undefined}>Docs</a>
    <a href="/plugins" aria-current={section === 'plugins' ? 'page' : undefined}>Plugins</a>
    <a href="/examples" aria-current={section === 'examples' ? 'page' : undefined}>Examples</a>
    <a href="/team" aria-current={section === 'team' ? 'location' : undefined}>Team</a>
    <a href="/blog" aria-current={section === 'blog' ? 'location' : undefined}>Blog</a>
  </>
}

export function SiteHeader({ section, user, chatOpen, toggleChat, chatToggleRef }: {
  section?: string
  user?: ChatUser | null
  chatOpen: boolean
  toggleChat: () => void
  chatToggleRef: Ref<HTMLButtonElement>
}) {
  const headerRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const header = headerRef.current?.closest('header')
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

  return <div className="site-container site-bar-inner" ref={headerRef}>
    <Brand />
    <nav aria-label="Main navigation">
      <SiteLinks section={section} />
    </nav>
    <div className="site-header-actions">
      <a className="site-utility site-utility-labeled" href={source} aria-label="View DeskMVC on GitHub" title="View on GitHub">
        <GitHubIcon size={22} />
        <span>GitHub</span>
      </a>
      <a className="site-utility site-utility-labeled" href={source} aria-label="Star DeskMVC on GitHub" title="Star on GitHub">
        <Star size={22} aria-hidden="true" />
        <span>Star</span>
      </a>
      <a className="site-utility site-utility-labeled" href="/contribute"
        aria-label="Contribute" title="Contribute" aria-current={section === 'contribute' ? 'page' : undefined}>
        <GitPullRequest size={22} aria-hidden="true" />
        <span>Contribute</span>
      </a>
      <AccountPopover user={user} />
      <button className="site-utility site-chat-toggle" type="button" ref={chatToggleRef}
        aria-label={chatOpen ? 'Close chat' : 'Open chat'} title={chatOpen ? 'Close chat' : 'Open chat'}
        aria-expanded={chatOpen} aria-controls="site-chat" onClick={toggleChat}>
        <MessageCircle size={22} aria-hidden="true" />
      </button>
    </div>
  </div>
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
          <a href="/docs/quickstart">Quickstart</a>
          <a href="/docs">Documentation</a>
          <a href="/examples">Example applications</a>
          <a href="/plugins">Plugin catalog</a>
        </nav>
        <nav aria-label="Open-source project">
          <h2>Project</h2>
          <a href={source}>Source on GitHub <ExternalLink size={14} aria-hidden="true" /></a>
          <a href="/blog">Blog</a>
          <a href="/contribute">Contribute</a>
          <a href="/docs/developing-plugins">Authoring plugins</a>
        </nav>
      </div>
      <div className="footer-legal">
        <span>DeskMVC contributors</span>
        <nav className="policy-nav" aria-label="Website policies">
          {sitePolicies.map(({ path, title }) => <a
            key={path}
            href={path}
            aria-current={path === route ? 'page' : undefined}
          >{path === '/license' ? 'MIT License' : title}</a>)}
        </nav>
      </div>
    </div>
  </footer>
}
