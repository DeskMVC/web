export type ArticleMetadata = { type: 'BlogPosting' | 'TechArticle'; date?: string }

const sectionNames: Record<string, string> = {
  '/docs': 'Documentation',
  '/docs/components': 'React component reference',
  '/plugins': 'Plugins',
  '/examples': 'Examples',
  '/team': 'Team',
  '/blog': 'Blog',
}

export function siteStructuredData({ canonical, title, description, image, logo, article }: {
  canonical: URL
  title: string
  description: string
  image: URL
  logo: URL
  article?: ArticleMetadata
}) {
  const homepage = new URL('/', canonical)
  const websiteId = new URL('#website', homepage).href
  const organizationId = new URL('#organization', homepage).href
  const organization = {
    '@type': 'Organization', '@id': organizationId,
    name: 'DeskMVC', url: homepage.href, logo: logo.href,
    sameAs: ['https://github.com/DeskMVC'],
  }
  const website = {
    '@type': 'WebSite', '@id': websiteId,
    name: 'DeskMVC', url: homepage.href, inLanguage: 'en',
    publisher: { '@id': organizationId },
  }
  const graph: object[] = []

  if (canonical.pathname === '/') {
    graph.push(organization, website, {
      '@type': ['SoftwareApplication', 'SoftwareSourceCode'],
      '@id': new URL('#framework', homepage).href,
      name: 'DeskMVC', url: homepage.href, description, image: image.href,
      applicationCategory: 'DeveloperApplication',
      programmingLanguage: 'TypeScript',
      codeRepository: 'https://github.com/DeskMVC/core',
      license: new URL('/license', homepage).href,
      publisher: { '@id': organizationId },
    })
  } else {
    const parents = Object.entries(sectionNames)
      .filter(([path]) => canonical.pathname.startsWith(path + '/'))
      .sort(([a], [b]) => a.length - b.length)
    const breadcrumb = [['/', 'DeskMVC'], ...parents, [canonical.pathname, title]]
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': new URL('#breadcrumbs', canonical).href,
      itemListElement: breadcrumb.map(([path, name], index) => ({
        '@type': 'ListItem', position: index + 1, name, item: new URL(path, homepage).href,
      })),
    })
    if (article) {
      graph.push({
        '@type': article.type,
        '@id': new URL('#article', canonical).href,
        headline: title, description, url: canonical.href, inLanguage: 'en',
        image: image.href,
        mainEntityOfPage: canonical.href,
        isPartOf: { '@id': websiteId },
        publisher: { '@id': organizationId },
        ...(article.date && { datePublished: article.date }),
      })
    }
  }

  return { '@context': 'https://schema.org', '@graph': graph }
}
