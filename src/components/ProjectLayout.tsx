import type { ReactNode } from 'react'

export function ProjectLayout({ children, titleId }: { children: ReactNode; titleId: string }) {
  return <div className="home">
    <article className="site-container examples-page project-layout" aria-labelledby={titleId}>
      {children}
    </article>
  </div>
}
