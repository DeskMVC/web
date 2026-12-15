import Markdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { contributePanelId, openContributePanel } from '../components/ContributePanel'
import { ProjectLayout } from '../components/ProjectLayout'

export const posts = Object.entries(
  import.meta.glob<string>('../../content/posts/*.md', { eager: true, query: '?raw', import: 'default' }),
).map(([path, markdown]) => {
  const slug = path.slice(path.lastIndexOf('/') + 1).replace(/\.md$/, '')
  const heading = markdown.match(/^# +(.+)\r?$/m)
  const body = (heading ? markdown.replace(heading[0], '') : markdown).trim()
  return {
    slug,
    title: heading?.[1].trim() || slug.replaceAll('-', ' '),
    date: slug.match(/^(\d{4}-\d{2}-\d{2})-/)?.[1] ?? '',
    intro: body.split(/\r?\n[\t ]*\r?\n/, 1)[0],
    body,
  }
}).sort((left, right) => right.date.localeCompare(left.date) || right.slug.localeCompare(left.slug))

type Post = (typeof posts)[number]

const recentPosts = posts.slice(0, 6)
const postUrl = (post: Post) => `#/blog/${post.slug}`

const blogLinks: Components = {
  a({ node: _node, href, children, ...props }) {
    if (href === `#${contributePanelId}`) {
      return <a {...props} href={href} aria-haspopup="dialog" aria-controls={contributePanelId} onClick={event => {
        event.preventDefault()
        openContributePanel()
      }}>{children}</a>
    }
    return <a {...props} href={href}>{children}</a>
  },
}

function PostList({ entries, current }: { entries: Post[]; current?: Post }) {
  return <ul className="project-sidebar-links">
    {entries.map(post => <li key={post.slug}>
      <a href={postUrl(post)} aria-current={post === current ? 'page' : undefined}>{post.title}</a>
    </li>)}
  </ul>
}

function BlogIndex() {
  const [latest, ...previous] = recentPosts
  return <>
    <h1 id="blog-title">Blog</h1>
    {latest ? <article className="blog-feature prose">
      <h2><a href={postUrl(latest)}>{latest.title}</a></h2>
      <Markdown remarkPlugins={[remarkGfm]} components={{
        ...blogLinks,
        h2: 'h3',
        h3: 'h4',
        h4: 'h5',
        h5: 'h6',
      }}>{latest.body}</Markdown>
    </article> : <p>No posts yet.</p>}
    {previous.length > 0 && <section className="blog-previous">
      <h2>Previous posts</h2>
      {previous.map(post => <article key={post.slug} className="prose">
        <h3><a href={postUrl(post)}>{post.title}</a></h3>
        <Markdown remarkPlugins={[remarkGfm]}>{post.intro}</Markdown>
      </article>)}
    </section>}
  </>
}

export function Blog({ post, archive = false }: { post?: Post; archive?: boolean }) {
  return <ProjectLayout titleId="blog-title">
    <div className="project-detail article-content blog-content">
      {post ? <article className="prose">
        <a className="blog-back" href="#/blog">Back to blog</a>
        <h1 id="blog-title">{post.title}</h1>
        <Markdown remarkPlugins={[remarkGfm]} components={blogLinks}>{post.body}</Markdown>
      </article> : archive ? <>
        <a className="blog-back" href="#/blog">Back to blog</a>
        <h1 id="blog-title">Blog archives</h1>
        {posts.length ? <PostList entries={posts} /> : <p>No posts yet.</p>}
      </> : <BlogIndex />}
    </div>
    <aside className="project-sidebar">
      <nav className="project-sidebar-panel" aria-labelledby="blog-sidebar-title">
        <h2 id="blog-sidebar-title">Recent posts</h2>
        <PostList entries={recentPosts} current={post} />
        <a className="project-action blog-archive-link" href="#/blog/archives" aria-current={archive ? 'page' : undefined}>View archives</a>
      </nav>
    </aside>
  </ProjectLayout>
}
