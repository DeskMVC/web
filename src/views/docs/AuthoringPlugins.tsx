import { DocsMarkdown } from '../../components/DocsMarkdown'
import content from './authoring-plugins.md?raw'

export function AuthoringPlugins() {
  return <DocsMarkdown>{content}</DocsMarkdown>
}
