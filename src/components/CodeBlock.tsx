import Prism from 'prismjs'
import 'prismjs/components/prism-typescript.js'
import 'prismjs/components/prism-jsx.js'
import 'prismjs/components/prism-tsx.js'
import 'prismjs/components/prism-bash.js'

type CodeBlockProps = {
  code: string
  language: 'typescript' | 'tsx' | 'bash' | 'plain'
}

export function CodeBlock({ code, language }: CodeBlockProps) {
  if (language === 'plain') {
    return <pre className="code-block" tabIndex={0}><code>{code}</code></pre>
  }

  const markup = Prism.highlight(code, Prism.languages[language], language)

  return <pre className="code-block" tabIndex={0}>
    <code className={`language-${language}`} dangerouslySetInnerHTML={{ __html: markup }} />
  </pre>
}
