import { CircleUserRound, LogOut } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import type { ChatUser } from '../firebaseAccount'
import './AccountPopover.css'

export function AccountPopover({ user }: { user?: ChatUser | null }) {
  const id = useId()
  const panel = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const name = user?.isAnonymous ? 'Guest' : user?.displayName || user?.email || (user ? 'Account' : 'Signed out')

  async function changeSession() {
    setBusy(true)
    setError('')
    try {
      const { signOutChatUser, signInWithGoogle } = await import('../firebaseAccount')
      if (user) await signOutChatUser()
      else await signInWithGoogle()
      panel.current?.hidePopover()
      trigger.current?.focus()
    } catch (error) {
      const code = (error as { code?: string } | null)?.code
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        setError(user ? 'Couldn’t sign out. Try again.' : 'Couldn’t sign in with Google. Try again.')
      }
    } finally {
      setBusy(false)
    }
  }

  if (user === undefined) return null

  return <>
    <button className="site-utility site-utility-labeled account-trigger" type="button" ref={trigger} popoverTarget={id}
      aria-label={`Account: ${name}`} title={`Account: ${name}`} onClick={event => {
        const bounds = event.currentTarget.getBoundingClientRect()
        panel.current?.style.setProperty('--account-top', `${bounds.bottom}px`)
        panel.current?.style.setProperty('--account-right', `${window.innerWidth - bounds.right}px`)
      }}>
      <CircleUserRound size={22} aria-hidden="true" />
      <span>{user ? name : 'Sign in'}</span>
    </button>
    <div className="account-popover" id={id} popover="auto" ref={panel} role="group" aria-label="Account details">
      <strong>{name}</strong>
      {user?.email && user.email !== name && <p>{user.email}</p>}
      {user?.isAnonymous && <p>Guest chat session</p>}
      <button className="account-action" type="button" disabled={busy} onClick={changeSession}>
        {user && <LogOut size={16} aria-hidden="true" />}
        {user ? 'Sign out' : 'Sign in with Google'}
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  </>
}
