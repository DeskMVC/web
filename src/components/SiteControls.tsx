import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { trackEvent } from '../analytics'
import { draftEvent, draftStorageKey } from '../contributionDraft'
import type { ChatUser } from '../firebaseAccount'
import type { ContributionDraft } from '../firebaseChat'
import { SiteHeader } from './SiteChrome'
import { SignInDialog } from './SignInDialog'

const ChatPanel = lazy(() => import('./ChatPanel').then(({ ChatPanel }) => ({ default: ChatPanel })))

const chatStorageKey = 'deskmvc.chat.open'

export function SiteControls({ section }: { section: string }) {
  const [user, setUser] = useState<ChatUser | null>()
  const [open, setOpen] = useState(false)
  const [chatOpened, setChatOpened] = useState(false)
  const [panel, setPanel] = useState<HTMLElement | null>(null)
  const toggle = useRef<HTMLButtonElement>(null)

  function setChatOpen(value: boolean) {
    setOpen(value)
    if (value) setChatOpened(true)
    try {
      localStorage.setItem(chatStorageKey, String(value))
    } catch {
      // Chat still works when browser storage is unavailable.
    }
  }

  useEffect(() => {
    setPanel(document.getElementById('site-chat'))
    try {
      const restoreChat = localStorage.getItem(chatStorageKey) === 'true'
      setOpen(restoreChat)
      setChatOpened(restoreChat)
    } catch {
      // Leave chat closed when browser storage is unavailable.
    }

    let active = true
    let unsubscribe: (() => void) | undefined
    let hadUser = false
    import('../firebaseAccount').then(({ watchChatUser }) => {
      if (active) unsubscribe = watchChatUser(next => {
        if (!next && hadUser) setChatOpen(false)
        hadUser = Boolean(next)
        setUser(next)
      })
    }).catch(() => {
      if (active) setUser(null)
    })
    return () => {
      active = false
      unsubscribe?.()
    }
  }, [])

  useEffect(() => {
    if (panel) panel.hidden = !open
  }, [open, panel])

  function closeChat() {
    setChatOpen(false)
    toggle.current?.focus({ preventScroll: true })
  }

  function openContribute(draft: ContributionDraft) {
    closeChat()
    if (section === 'contribute') {
      window.dispatchEvent(new CustomEvent(draftEvent, { detail: draft }))
      return
    }
    try {
      sessionStorage.setItem(draftStorageKey, JSON.stringify(draft))
    } catch {
      // The contribution form can still open without the draft.
    }
    window.location.assign('/contribute')
  }

  return <>
    <SiteHeader section={section} user={user} chatOpen={open} chatToggleRef={toggle}
      toggleChat={() => {
        if (open) {
          closeChat()
          return
        }
        setChatOpen(true)
        trackEvent('chat_opened')
        requestAnimationFrame(() => {
          if (!panel) return
          panel.focus({ preventScroll: true })
          if (getComputedStyle(panel).position === 'static') panel.scrollIntoView({ block: 'start' })
        })
      }} />
    <SignInDialog user={user} />
    {panel && chatOpened && createPortal(
      <div style={{ display: 'contents' }} onKeyDown={event => {
        if (event.key === 'Escape' && !event.defaultPrevented) closeChat()
      }}>
        {user ? <Suspense fallback={<p role="status">Loading chat…</p>}>
          <ChatPanel key={user.uid} open={open} onContribute={openContribute} />
        </Suspense> : open && <div className="chat-sign-in">
          <h2>Chat with Engelbart</h2>
          {user === undefined ? <p role="status">Loading your account…</p> : <>
            <p>Sign in to ask the DeskMVC support agent a question.</p>
            <button type="button" className="contributor-primary" data-open-sign-in>Sign in to chat</button>
          </>}
        </div>}
      </div>, panel)}
  </>
}
