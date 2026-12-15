import { DocsMarkdown } from '../../components/DocsMarkdown'
import content from './component-registry.md?raw'

export function ComponentRegistry() {
  return <DocsMarkdown>{content}</DocsMarkdown>
}
