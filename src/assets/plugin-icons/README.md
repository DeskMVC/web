# Plugin platform icons

The plugin catalog and related-plugin cards share the [`PluginIcon` component](../../components/PluginIcon.tsx). Existing full-color platform assets are mapped in [`pluginCatalog.ts`](../../views/pluginCatalog.ts). For other plugins, the site reads the Simple Icons slug from the Core plugin index’s `icon` field and renders it to a static SVG at build time. A missing icon uses the code icon, or the existing GitHub mark for GitHub.

Set `icon` in Core’s `packages/plugins/plugins.json`, then run `npm run sync:plugin-index` to refresh the website snapshot. To use a full-color asset, save it here, record its source, and add the plugin slug and filename to the local mapping.

## Sources

The SVG files come from the [Devicon v2.17.0 release](https://github.com/devicons/devicon/tree/v2.17.0/icons). See [the Devicon license](LICENSE-devicon.txt).

The Valkey PNG is the [favicon from Valkey's official website](https://valkey.io/img/favicon/favicon-32x32.png).

Monochrome marks come from the [Simple Icons set in React Icons](https://react-icons.github.io/react-icons/icons/si/).

The marks identify the platforms each plugin integrates with.
