export const siteOrigin = 'https://deskmvc.com'

export const canonicalAliases = new Map([
  ['/architecture', '/'],
  ['/docs/introduction', '/docs'],
])

export const markdownPath = path => path === '/' ? '/index.md' : `${path}.md`
