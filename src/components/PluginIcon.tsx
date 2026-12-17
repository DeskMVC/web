import { CodeXml } from 'lucide-react'
import { GitHubIcon } from './GitHubIcon'

export function PluginIcon({ slug, icon, size, loading }: { slug: string; icon?: string; size: number; loading?: 'lazy' | 'eager' }) {
  if (icon) return <img src={icon} alt="" width={size} height={size} loading={loading} />
  if (slug === 'github') return <GitHubIcon size={size} />
  return <CodeXml size={size} aria-hidden="true" />
}
