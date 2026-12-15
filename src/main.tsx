import { useEffect, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import { BetaNotice } from './components/BetaNotice'
import { SiteFooter, SiteHeader } from './components/SiteChrome'
import { Blog, posts } from './pages/Blog'
import { Docs, docTopics, packages, packageSlug } from './pages/Docs'
import { ExampleProject, Examples, examples } from './pages/Examples'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { Plugins, plugins } from './pages/Plugins'
import { SitePolicy, sitePolicies } from './pages/SitePolicies'
import './styles.css'
import './home.css'

// Hash routes survive direct visits and reloads on a static host.
function subscribe(callback: () => void) {
  window.addEventListener('hashchange', callback)
  return () => window.removeEventListener('hashchange', callback)
}

function readRoute() {
  return window.location.hash.slice(1) || '/'
}

function App() {
  const location = useSyncExternalStore(subscribe, readRoute)
  const [route, docHeading] = location.startsWith('/docs')
    ? location.split('#', 2)
    : [location]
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

  if (isHome) {
    title = 'MVC for Electron'
    page = <Home />
  } else if (isExamples) {
    title = example ? example[1] : 'Example Applications'
    page = example ? <ExampleProject example={example} /> : <Examples />
  } else if (route === '/blog' || isBlogArchive || (post && !rest.length)) {
    title = isBlogArchive ? 'Blog archives' : post?.title || 'Blog'
    page = <Blog post={isBlogArchive ? undefined : post} archive={isBlogArchive} />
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
    document.title = `DeskMVC · ${title}`
    if (homeSection) {
      const target = document.getElementById(homeSection)
      target?.focus({ preventScroll: true })
      target?.scrollIntoView()
    } else if (!isDocs || !docHeading) {
      window.scrollTo(0, 0)
    }
  }, [route, title, homeSection, isDocs, docHeading])

  return <>
    <SiteHeader section={section} />
    <main>
      <BetaNotice />
      {page}
    </main>
    <SiteFooter route={route} />
  </>
}

const root = document.getElementById('root')
if (!root) throw new Error('Missing application root')

createRoot(root).render(<App />)
