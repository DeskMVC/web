import { useEffect, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import { SiteFooter, SiteHeader } from './components/SiteChrome'
import { Blog, posts } from './pages/Blog'
import { Docs, PackageDocs, packages, packageSlug } from './pages/Docs'
import { ExampleProject, Examples, examples } from './pages/Examples'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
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
  const route = useSyncExternalStore(subscribe, readRoute)
  const [, section, slug, ...rest] = route.split('/')
  const isBlogArchive = route === '/blog/archives'
  const post = section === 'blog' ? posts.find(entry => entry.slug === slug) : undefined
  const entry = section === 'docs' ? packages.find(item => packageSlug(item) === slug) : undefined
  const example = section === 'examples' && !rest.length && examples.find(([, , id]) => id === slug)
  let title = 'Page not found'
  let page = <NotFound />

  const homeSection = route === '/architecture' ? 'architecture' : null
  const isHome = route === '/' || Boolean(homeSection)
  const isExamples = route === '/examples' || Boolean(example)

  if (isHome) {
    title = 'MVC for Electron'
    page = <Home />
  } else if (isExamples) {
    title = example ? example[1] : 'Example Applications'
    page = example ? <ExampleProject example={example} /> : <Examples />
  } else if (route === '/blog' || isBlogArchive || (post && !rest.length)) {
    title = isBlogArchive ? 'Blog archives' : post?.title || 'Blog'
    page = <Blog post={isBlogArchive ? undefined : post} archive={isBlogArchive} />
  } else if (route === '/docs' || (entry && !rest.length)) {
    title = entry?.name || 'Package docs'
    page = entry ? <PackageDocs entry={entry} /> : <Docs />
  }

  useEffect(() => {
    document.title = `DeskMVC · ${title}`
    if (homeSection) {
      const target = document.getElementById(homeSection)
      target?.focus({ preventScroll: true })
      target?.scrollIntoView()
    } else {
      window.scrollTo(0, 0)
    }
  }, [route, title, homeSection])

  return <>
    <SiteHeader section={section} />
    <main className={isHome || isExamples ? undefined : 'site-container'}>{page}</main>
    <SiteFooter />
  </>
}

const root = document.getElementById('root')
if (!root) throw new Error('Missing application root')

createRoot(root).render(<App />)
