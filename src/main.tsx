import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import { trackEvent, trackPageView } from './analytics'
import { BetaNotice } from './components/BetaNotice'
import { ChatPanel } from './components/ChatPanel'
import { SiteFooter, SiteHeader } from './components/SiteChrome'
import { Blog, posts } from './pages/Blog'
import { Contribute } from './pages/Contribute'
import { Docs, docTopics, packages, packageSlug } from './pages/Docs'
import { ExampleProject, Examples, examples } from './pages/Examples'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { Plugins, plugins } from './pages/Plugins'
import { SitePolicy, sitePolicies } from './pages/SitePolicies'
import type { ChatUser, ContributionDraft } from './firebaseChat'
import './styles.css'
import './home.css'
import './components/SidePanel.css'

function navigateFromLink(event: MouseEvent, onNavigate: () => void) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const link = event.target instanceof Element ? event.target.closest('a[href]') : null
  if (!(link instanceof HTMLAnchorElement) || link.target || link.hasAttribute('download')) return

  const url = new URL(link.href)
  if (url.origin !== window.location.origin || url.pathname === '/LICENSE') return
  if (url.pathname === window.location.pathname && url.search === window.location.search && url.hash) return

  event.preventDefault()
  if (url.href === window.location.href) return
  window.history.pushState(null, '', url)
  onNavigate()
}

function subscribe(callback: () => void) {
  const onClick = (event: MouseEvent) => navigateFromLink(event, callback)
  document.addEventListener('click', onClick)
  window.addEventListener('popstate', callback)
  window.addEventListener('hashchange', callback)
  return () => {
    document.removeEventListener('click', onClick)
    window.removeEventListener('popstate', callback)
    window.removeEventListener('hashchange', callback)
  }
}

function readRoute() {
  return window.location.href
}

const chatStorageKey = 'deskmvc.chat.open'

function readChatOpen() {
  try {
    return localStorage.getItem(chatStorageKey) === 'true'
  } catch {
    return false
  }
}

function App() {
  const [user, setUser] = useState<ChatUser | null>()
  const [chatOpen, setChatOpen] = useState(readChatOpen)
  const sidePanel = useRef<HTMLElement>(null)
  const previousChatOpen = useRef(chatOpen)
  const chatToggleRef = useRef<HTMLButtonElement>(null)
  const [contributionForm, setContributionForm] = useState<{ revision: number; draft?: ContributionDraft }>({
    revision: 0,
  })
  const location = useSyncExternalStore(subscribe, readRoute)
  const url = new URL(location)
  const route = url.pathname.replace(/\/+$/, '') || '/'
  const docHeading = url.hash.slice(1)
  const [, section, slug, ...rest] = route.split('/')
  const isBlogArchive = route === '/blog/archives'
  const post = section === 'blog' ? posts.find(entry => entry.slug === slug) : undefined
  const entry = section === 'docs' ? packages.find(item => packageSlug(item) === slug) : undefined
  const docTopic = section === 'docs' && !rest.length
    ? docTopics.find(item => item.slug === (slug === 'overview' ? 'quickstart' : slug ?? 'introduction'))
    : undefined
  const example = section === 'examples' && !rest.length && examples.find(([, , id]) => id === slug)
  let title = 'Page not found'
  let page = <NotFound />

  const homeSection = route === '/architecture' ? 'architecture' : null
  const isHome = route === '/' || Boolean(homeSection)
  const isExamples = route === '/examples' || Boolean(example)
  const isDocs = route === '/docs/packages' || Boolean(docTopic || (entry && !rest.length))
  const plugin = section === 'plugins' && !rest.length ? plugins.find(item => item.slug === slug) : undefined
  const policy = sitePolicies.find(item => item.path === route)

  function openContribute(draft: ContributionDraft) {
    setContributionForm(form => ({ revision: form.revision + 1, draft }))
    setChatOpen(false)
    if (route !== '/contribute') {
      window.history.pushState(null, '', '/contribute')
      window.dispatchEvent(new PopStateEvent('popstate'))
    }
  }

  function closeChat() {
    setChatOpen(false)
    chatToggleRef.current?.focus({ preventScroll: true })
  }

  if (isHome) {
    title = 'MVC for Electron'
    page = <Home />
  } else if (isExamples) {
    title = example ? example[1] : 'Example Applications'
    page = example ? <ExampleProject example={example} /> : <Examples />
  } else if (route === '/blog' || isBlogArchive || (post && !rest.length)) {
    title = isBlogArchive ? 'Blog archives' : post?.title || 'Blog'
    page = <Blog post={isBlogArchive ? undefined : post} archive={isBlogArchive} />
  } else if (route === '/contribute') {
    title = 'Contribute'
    page = <Contribute uid={user?.uid} draft={contributionForm.draft} formRevision={contributionForm.revision}
      onSubmitted={() => setContributionForm(form => form.revision === contributionForm.revision
        ? { revision: form.revision }
        : form)} />
  } else if (isDocs) {
    title = docTopic?.title ?? entry?.name ?? 'Package docs'
    page = <Docs entry={entry} topic={docTopic} route={route} activeHeading={docHeading} />
  } else if (route === '/plugins' || plugin) {
    title = plugin?.title ?? 'Plugins'
    page = <Plugins plugin={plugin} />
  } else if (policy) {
    title = policy.title
    page = <SitePolicy policy={policy} />
  }

  useEffect(() => {
    let active = true
    let unsubscribe: (() => void) | undefined
    let hadUser = false
    import('./firebaseChat').then(({ watchChatUser }) => {
      if (active) unsubscribe = watchChatUser(next => {
        if (!next && hadUser) setChatOpen(false)
        hadUser = Boolean(next)
        setUser(next)
      })
    }).catch(() => {
      if (active) setUser(null)
    })
    return () => {
      active = false
      unsubscribe?.()
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(chatStorageKey, String(chatOpen))
    } catch {
      // Chat still works when browser storage is unavailable.
    }
  }, [chatOpen])

  useEffect(() => {
    const panel = sidePanel.current
    if (chatOpen && !previousChatOpen.current && panel) {
      panel.focus({ preventScroll: true })
      if (getComputedStyle(panel).position === 'static') panel.scrollIntoView({ block: 'start' })
    }
    previousChatOpen.current = chatOpen
  }, [chatOpen])

  useEffect(() => {
    document.title = `DeskMVC · ${title}`
    if (homeSection) {
      const target = document.getElementById(homeSection)
      target?.focus({ preventScroll: true })
      target?.scrollIntoView()
    } else if (!isDocs || !docHeading) {
      window.scrollTo(0, 0)
    }
  }, [route, title, homeSection, isDocs, docHeading])

  useEffect(() => {
    trackPageView(title === 'Page not found' ? '/404' : route, `DeskMVC · ${title}`)
  }, [route, title])

  return <div className="site-shell">
    <SiteHeader section={section} user={user} chatOpen={chatOpen} chatToggleRef={chatToggleRef}
      toggleChat={() => {
        if (chatOpen) closeChat()
        else {
          setChatOpen(true)
          trackEvent('chat_opened')
        }
      }} />
    <div className="site-content">
      <main>
        <BetaNotice />
        {page}
      </main>
      <SiteFooter route={route} />
    </div>
    <aside className="side-panel" ref={sidePanel} tabIndex={-1} hidden={!chatOpen}
      aria-label="Ask a question about DeskMVC"
      onKeyDown={event => {
        if (event.key === 'Escape' && !event.defaultPrevented) closeChat()
      }}>
      <ChatPanel key={user?.uid} open={chatOpen} onContribute={openContribute} />
    </aside>
  </div>
}

const root = document.getElementById('root')
if (!root) throw new Error('Missing application root')

const { hash, pathname, origin, search } = window.location
if (pathname === '/' && hash.startsWith('#/')) {
  const bookmarkedRoute = new URL(origin + hash.slice(1))
  if (!bookmarkedRoute.search) bookmarkedRoute.search = search
  window.history.replaceState(window.history.state, '', bookmarkedRoute)
}

createRoot(root).render(<App />)
