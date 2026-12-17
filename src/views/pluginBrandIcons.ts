import * as simpleIcons from 'react-icons/si'
import type { IconType } from 'react-icons'

const icons = new Map<string, IconType>(
  Object.entries(simpleIcons).map(([name, icon]) => [name.slice(2).toLowerCase(), icon]),
)

export function findPluginBrandIcon(slug: string) {
  return icons.get(slug)
}
