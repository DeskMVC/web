import { ArrowUp, RotateCcw } from 'lucide-react'
import { Fragment, useEffect, useRef, useState, type SubmitEvent } from 'react'
import { trackEvent } from '../analytics'
import logo from '../assets/deskmvc-logo.png?url'
import type { ChatCursor, ChatMessage, ChatSession, ContributionDraft } from '../firebaseChat'
import { DocsMarkdown } from './DocsMarkdown'
import './ChatPanel.css'

const cursorKey = (uid: string) => `deskmvc.chat.cursor.${uid}`
const agentName = 'Engelbart'
const messageTime = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' })

function readCursor(uid: string): ChatCursor | undefined {
  try {
    const cursor = JSON.parse(localStorage.getItem(cursorKey(uid)) ?? 'null') as ChatCursor | null
    if (typeof cursor?.id === 'string' && Number.isSafeInteger(cursor.seconds) &&
      Number.isSafeInteger(cursor.nanoseconds)) return cursor
  } catch {
    // The reset cursor is optional when storage is unavailable.
  }
}

function followsCursor(message: ChatCursor | undefined, cursor: ChatCursor) {
  if (!message) return false
  return (message.seconds - cursor.seconds ||
    message.nanoseconds - cursor.nanoseconds ||
    (message.id > cursor.id ? 1 : message.id === cursor.id ? 0 : -1)) > 0
}

const contributionLabels = {
  'Feature request': 'Submit a feature request',
  'Bug report': 'Submit a bug report',
  Idea: 'Submit an idea',
}

export function ChatPanel({ open, onContribute }: {
  open: boolean
  onContribute: (draft: ContributionDraft) => void
}) {
  const prompt = useRef<HTMLTextAreaElement>(null)
  const transcript = useRef<HTMLDivElement>(null)
  const [attempt, setAttempt] = useState(0)
  const [session, setSession] = useState<ChatSession>()
  const threadUid = useRef<string | undefined>(undefined)
  const [cursor, setCursor] = useState<ChatCursor>()
  const resetCursors = useRef(new Map<string, ChatCursor>())
  const [{ messages, pending }, setThread] = useState<{
    messages: ChatMessage[]
    pending: ChatMessage[]
  }>({ messages: [], pending: [] })
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [connectionError, setConnectionError] = useState(false)
  const [sendError, setSendError] = useState('')
  useEffect(() => {
    if (!open) return

    let active = true
    let unsubscribe: (() => void) | undefined
    function handleError() {
      if (!active) return
      setSession(undefined)
      setConnectionError(true)
    }

    setSession(undefined)
    setConnectionError(false)
    import('../firebaseChat').then(({ connectChat }) => connectChat()).then(chat => {
      if (!active) return
      if (threadUid.current !== chat.uid) {
        threadUid.current = chat.uid
        setThread({ messages: [], pending: [] })
      }
      setCursor(resetCursors.current.get(chat.uid) ?? readCursor(chat.uid))
      unsubscribe = chat.listen(history => {
        setThread(current => {
          const acknowledged = new Set(history.map(message => message.clientMessageId))
          const remaining = current.pending.filter(message => !acknowledged.has(message.id))
          const previous = new Set(current.messages.map(message => message.id))

          // Older function revisions save questions without a client message ID.
          for (const saved of history) {
            if (saved.role !== 'user' || saved.clientMessageId || previous.has(saved.id)) continue
            const index = remaining.findIndex(message => message.content === saved.content)
            if (index !== -1) remaining.splice(index, 1)
          }
          return { messages: history, pending: remaining }
        })
        setSession(chat)
      }, handleError)
    }).catch(handleError)

    return () => {
      active = false
      unsubscribe?.()
    }
  }, [open, attempt])

  useEffect(() => {
    const log = transcript.current
    if (open && log) log.scrollTop = log.scrollHeight
  }, [open, messages, pending, sending, cursor])

  const visibleMessages = messages.filter(message => !cursor || followsCursor(message.cursor, cursor))
    .filter((message, index, rows) => message.kind !== 'progress' ||
      (sending && !pending.length && index === rows.length - 1))
  const displayedMessages = [...visibleMessages, ...pending]
  const empty = displayedMessages.length === 0 && !sending
  const reading = visibleMessages[visibleMessages.length - 1]?.kind === 'progress'
  const lastVisible = visibleMessages[visibleMessages.length - 1]?.cursor

  function resetTranscript() {
    if (!session || !lastVisible || sending || pending.length) return
    setCursor(lastVisible)
    resetCursors.current.set(session.uid, lastVisible)
    setSendError('')
    try {
      localStorage.setItem(cursorKey(session.uid), JSON.stringify(lastVisible))
    } catch {
      // The cursor still applies until this page reloads.
    }
    prompt.current?.focus()
  }

  async function send(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const message = draft.trim()
    if (!session || !message || sending) return

    const id = crypto.randomUUID()
    setThread(current => ({
      ...current,
      pending: [...current.pending, { id, role: 'user', content: message }],
    }))
    setSending(true)
    setSendError('')
    setDraft('')
    trackEvent('chat_message_submitted')
    try {
      await session.send(message, id)
    } catch {
      setThread(current => ({
        ...current,
        pending: current.pending.filter(message => message.id !== id),
      }))
      setDraft(current => current || message)
      setSendError('Chat couldn’t reply. Try again in a moment.')
    } finally {
      setSending(false)
    }
  }

  const connectionStatus = connectionError ? <div className="chat-status" role="status">
    <p>Chat could not connect.</p>
    <button type="button" onClick={() => setAttempt(value => value + 1)}>Retry</button>
  </div> : !session ? <p className="chat-status" role="status">Loading chat…</p> : null
  const errorMessage = sendError && <p className="chat-error" role="alert">{sendError}</p>

  return <div id="chat-panel" className="chat-view" data-empty={empty ? '' : undefined} hidden={!open}>
      {empty && <div className="chat-welcome">
        <div className="chat-welcome-brand">
          <img src={logo} alt="" width={28} height={28} />
          <span>{agentName}</span>
        </div>
        <h2>I'm Engelbart, the DeskMVC support agent.</h2>
        <p>What would you like to build?</p>
      </div>}
      <div className="chat-transcript" ref={transcript} role="log" aria-label="Chat messages" hidden={empty}>
        {displayedMessages.map(message => {
          const time = message.cursor && new Date(message.cursor.seconds * 1000)
          const draft = message.role === 'assistant' ? message.contributionDraft : undefined
          const links = message.role === 'assistant' ? message.links : undefined
          return <div className="chat-message" data-role={message.role} key={message.clientMessageId ?? message.id}>
            <div className="chat-message-meta">
              {message.role === 'assistant' && <img src={logo} alt="" width={24} height={24} />}
              <span className="chat-message-author">{message.role === 'user' ? 'You' : agentName}</span>
              {time && <time dateTime={time.toISOString()}>{messageTime.format(time)}</time>}
            </div>
            <div className="prose chat-message-body">
              <DocsMarkdown appearance="chat">{message.content}</DocsMarkdown>
            </div>
            {message.truncated && <small>Reply reached the length limit.</small>}
            {draft &&
              <button className="chat-contribution-draft" type="button" onClick={() => onContribute(draft)}>
                {contributionLabels[draft.type]}
              </button>}
            {!!links?.length && <footer className="chat-message-links">
              {links.map(({ path, label }, index) => <Fragment key={path}>
                {index > 0 && <span aria-hidden="true"> · </span>}
                <a href={path}>{label}</a>
              </Fragment>)}
            </footer>}
          </div>
        })}
        {!empty && connectionStatus}
        {sending && !reading && <p className="chat-status">Waiting for a reply…</p>}
      </div>
      {!empty && errorMessage}
      <form className="chat-compose" onSubmit={send}>
        {!empty && <button className="chat-icon-button" type="button" aria-label="Reset transcript" title="Reset transcript"
          disabled={!session || !lastVisible || sending || pending.length > 0} onClick={resetTranscript}>
          <RotateCcw size={18} aria-hidden="true" />
        </button>}
        <div className="chat-prompt">
          <textarea ref={prompt} aria-label="Your question" placeholder="Type your question…" maxLength={2000}
            rows={2} value={draft} onChange={event => setDraft(event.target.value)}
            onKeyDown={event => {
              if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault()
                event.currentTarget.form?.requestSubmit()
              }
            }} />
          <button className="chat-icon-button" type="submit" aria-label="Send question" title="Send question"
            disabled={!session || sending || !draft.trim()}>
            <ArrowUp size={19} aria-hidden="true" />
          </button>
        </div>
      </form>
      {empty && <div className="chat-empty-feedback">
        {connectionStatus}
        {errorMessage}
      </div>}
    </div>
}
