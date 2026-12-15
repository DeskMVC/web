import { DocsMarkdown } from '../../components/DocsMarkdown'
import content from './custom-components.md?raw'

export function CustomComponents() {
  return <DocsMarkdown>{content}</DocsMarkdown>
}
