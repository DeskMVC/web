import catalog from '../../content/plugins.json'
import coreIndex from '../../content/plugin-index.json'
import { findPluginBrandIcon } from './pluginBrandIcons'
import { integrationGuides } from './pluginGuides'

const platformIcons = import.meta.glob<string>('../assets/plugin-icons/*.{svg,png}', {
  eager: true, query: '?url', import: 'default',
})

const iconFiles: Partial<Record<string, string>> = {
  'db-duckdb': 'duckdb.svg',
  'db-mariadb': 'mariadb.svg',
  'db-mongodb': 'mongodb.svg',
  'db-mysql': 'mysql.svg',
  'db-oracle': 'oracle.svg',
  'db-postgres': 'postgresql.svg',
  'db-redis': 'redis.svg',
  'db-sqlite': 'sqlite.svg',
  'db-sqlserver': 'microsoftsqlserver.svg',
  'db-valkey': 'valkey.png',
  'firebase-admin': 'firebase.svg',
  'firebase-web': 'firebase.svg',
}

type CoverageMetric = { covered: number; total: number; percent: number | null }

type CorePlugin = {
  slug: string
  name: string
  title?: string
  category: string
  description: string
  tags: string[]
  libraries: string[]
  status: string
  package?: string
  icon?: string
  featured?: boolean
  testCount?: number
  coverage?: Record<'lines' | 'branches' | 'functions', CoverageMetric>
}

export const pluginStatusLabels = {
  public: 'Public',
  testing: 'Testing',
  development: 'Development',
  proposed: 'Proposed',
  archive: 'Archive',
} as const

export type CatalogStatus = keyof typeof pluginStatusLabels

export type CatalogEntry = {
  slug: string
  title: string
  description: string
  category: string
  tags: string[]
  libraries: string[]
  packageName?: string
  guideSlug: string
  icon?: string
  featured: boolean
  status: CatalogStatus
}

const index: CorePlugin[] = coreIndex
const packageFor = (plugin: CorePlugin) => plugin.package ?? `@deskmvc/${plugin.slug}`
const indexByPackage = new Map(index.map(plugin => [packageFor(plugin), plugin]))
const guidesByPackage = new Map(catalog.plugins.map(plugin => [plugin.name, plugin]))
function catalogStatus(plugin: CorePlugin): CatalogStatus {
  const { slug, status } = plugin
  switch (status) {
    case 'proposed':
    case 'development':
    case 'testing':
    case 'public':
    case 'archive':
      return status
    default:
      throw new Error(`Unexpected Core plugin status for ${slug}: ${status}`)
  }
}

export const plugins = catalog.plugins.map(plugin => {
  const entry = indexByPackage.get(plugin.name)
  return {
    ...plugin,
    title: entry?.title?.trim() || integrationGuides[plugin.slug]?.title || plugin.title,
    status: entry ? catalogStatus(entry) : 'public' as const,
    revision: catalog.revision,
    coverage: entry?.coverage,
    testsPassing: entry?.testCount ?? 0,
    tags: entry?.tags ?? [],
    libraries: entry?.libraries ?? [],
  }
})

export type Plugin = (typeof plugins)[number]

function iconFor(slug: string, brand?: string) {
  const file = iconFiles[slug]
  if (file) return platformIcons[`../assets/plugin-icons/${file}`]
  return brand && findPluginBrandIcon(brand) ? `/plugin-icons/${brand}.svg` : undefined
}

export const pluginEntries: CatalogEntry[] = [
  ...index.map((plugin): CatalogEntry => {
    const guide = guidesByPackage.get(packageFor(plugin))
    if (!guide) throw new Error(`Missing README snapshot for ${plugin.slug}`)
    return {
      slug: plugin.slug,
      title: plugin.name,
      description: plugin.description,
      category: plugin.category,
      tags: plugin.tags,
      libraries: plugin.libraries,
      packageName: guide.name,
      guideSlug: guide.slug,
      icon: iconFor(guide.slug, plugin.icon),
      featured: plugin.featured === true,
      status: catalogStatus(plugin),
    }
  }),
  ...catalog.plugins.filter(plugin => !indexByPackage.has(plugin.name)).map((plugin): CatalogEntry => ({
    slug: plugin.slug,
    title: plugin.title,
    description: plugin.description,
    category: plugin.category,
    tags: [plugin.category],
    libraries: [],
    packageName: plugin.name,
    guideSlug: plugin.slug,
    icon: iconFor(plugin.slug),
    featured: false,
    status: 'public',
  })),
].filter(plugin => plugin.status !== 'archive')
  .sort((left, right) => left.title.localeCompare(right.title, 'en'))

export function relatedPluginsFor(plugin: Plugin) {
  const tags = new Set(plugin.tags.map(tag => tag.toLowerCase()))
  return pluginEntries
    .filter(entry => entry.guideSlug !== plugin.slug && entry.category === plugin.category)
    .map(entry => ({
      entry,
      sharedTags: entry.tags.filter(tag => tags.has(tag.toLowerCase())).length,
    }))
    .sort((left, right) => right.sharedTags - left.sharedTags ||
      Number(right.entry.status === 'public') - Number(left.entry.status === 'public'))
    .slice(0, 4)
    .map(({ entry }) => entry)
}
