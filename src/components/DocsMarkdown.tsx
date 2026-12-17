import Markdown, { type UrlTransform } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { CodeBlock, type CodeLanguage } from './CodeBlock'

const languages: ReadonlyMap<string, CodeLanguage> = new Map([
  ['language-js', 'javascript'],
  ['language-javascript', 'javascript'],
  ['language-ts', 'typescript'],
  ['language-typescript', 'typescript'],
  ['language-tsx', 'tsx'],
  ['language-bash', 'bash'],
  ['language-sh', 'bash'],
  ['language-shell', 'bash'],
  ['language-css', 'css'],
  ['language-json', 'json'],
])

export function DocsMarkdown({ children, appearance, urlTransform }: {
  children: string
  appearance?: 'chat'
  urlTransform?: UrlTransform
}) {
  return <Markdown
    remarkPlugins={[remarkGfm]}
    skipHtml={appearance === 'chat'}
    urlTransform={urlTransform}
    components={{
      pre({ node, children: block, ...props }) {
        const code = node?.children[0]
        if (code?.type === 'element' && code.tagName === 'code') {
          const classes = code.properties.className
          const language = Array.isArray(classes) ? languages.get(String(classes[0])) : undefined
          const source = code.children.map(child => child.type === 'text' ? child.value : '').join('')
          return <CodeBlock code={source.replace(/\n$/, '')} language={language ?? 'plain'} appearance={appearance} />
        }
        return <pre {...props}>{block}</pre>
      },
    }}
  >{children}</Markdown>
}
