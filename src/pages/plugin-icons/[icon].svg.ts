import type { APIRoute } from 'astro'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { findPluginBrandIcon } from '../../views/pluginBrandIcons'
import { pluginEntries } from '../../views/pluginCatalog'

export function getStaticPaths() {
  const slugs = new Set(pluginEntries.flatMap(({ icon }) =>
    icon?.startsWith('/plugin-icons/') ? [icon.slice('/plugin-icons/'.length, -'.svg'.length)] : [],
  ))
  return [...slugs].map(icon => ({ params: { icon } }))
}

export const GET: APIRoute = ({ params }) => {
  const Icon = params.icon && findPluginBrandIcon(params.icon)
  if (!Icon) return new Response(null, { status: 404 })

  return new Response(renderToStaticMarkup(createElement(Icon, { color: '#0b1621' })), {
    headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' },
  })
}
