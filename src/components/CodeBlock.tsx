import Prism from 'prismjs'
import 'prismjs/components/prism-typescript.js'
import 'prismjs/components/prism-jsx.js'
import 'prismjs/components/prism-tsx.js'
import 'prismjs/components/prism-bash.js'
import 'prismjs/components/prism-css.js'
import 'prismjs/components/prism-json.js'

export type CodeLanguage = 'typescript' | 'tsx' | 'bash' | 'css' | 'json' | 'plain'

type CodeBlockProps = {
  code: string
  language: CodeLanguage
}

export function CodeBlock({ code, language }: CodeBlockProps) {
  return <div className="code-panel">
    <div className="code-panel-bar" aria-hidden="true">
      <span /><span /><span />
    </div>
    <pre className="code-block" tabIndex={0}>
      {language === 'plain' ? <code>{code}</code> : <code
        className={`language-${language}`}
        dangerouslySetInnerHTML={{ __html: Prism.highlight(code, Prism.languages[language], language) }}
      />}
    </pre>
  </div>
}
