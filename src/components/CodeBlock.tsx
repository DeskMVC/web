import Prism from 'prismjs'
import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import 'prismjs/components/prism-typescript.js'
import 'prismjs/components/prism-jsx.js'
import 'prismjs/components/prism-tsx.js'
import 'prismjs/components/prism-bash.js'
import 'prismjs/components/prism-css.js'
import 'prismjs/components/prism-json.js'
import 'prismjs/components/prism-markdown.js'

export type CodeLanguage = 'javascript' | 'typescript' | 'tsx' | 'bash' | 'css' | 'json' | 'markdown' | 'plain'

type CodeBlockProps = {
  code: string
  language: CodeLanguage
  appearance?: 'chat'
}

export function CodeBlock({ code, language, appearance }: CodeBlockProps) {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle')

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code)
      setCopyStatus('copied')
    } catch {
      setCopyStatus('failed')
    }
  }

  return <div className={appearance === 'chat' ? 'code-panel chat-code-panel' : 'code-panel'}>
    {appearance !== 'chat' && <div className="code-panel-bar" aria-hidden="true">
      <span /><span /><span />
    </div>}
    <pre className="code-block" tabIndex={0}>
      {language === 'plain' ? <code>{code}</code> : <code
        className={`language-${language}`}
        dangerouslySetInnerHTML={{ __html: Prism.highlight(code, Prism.languages[language], language) }}
      />}
    </pre>
    {appearance === 'chat' && <>
      <button type="button" className="chat-icon-button chat-copy-code" title="Copy code" aria-label="Copy code"
        onClick={copyCode} onBlur={() => setCopyStatus('idle')}>
        {copyStatus === 'copied' ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
      </button>
      {copyStatus !== 'idle' && <span className="chat-copy-status" role="status">
        {copyStatus === 'copied' ? 'Code copied.' : 'Couldn’t copy code.'}
      </span>}
    </>}
  </div>
}
