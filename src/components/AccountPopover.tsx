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
  const name = user?.displayName || user?.email || 'Account'

  async function changeSession() {
    setBusy(true)
    setError('')
    try {
      const { signOutChatUser } = await import('../firebaseAccount')
      await signOutChatUser()
      panel.current?.hidePopover()
      trigger.current?.focus()
    } catch {
      setError('Couldn’t sign out. Try again.')
    } finally {
      setBusy(false)
    }
  }

  if (!user) return <button className="site-utility site-utility-labeled account-trigger" type="button"
    data-open-sign-in ref={trigger} aria-label="Sign in" title="Sign in">
    <CircleUserRound size={22} aria-hidden="true" />
    <span>Sign in</span>
  </button>

  return <>
    <button className="site-utility site-utility-labeled account-trigger" type="button" ref={trigger} popoverTarget={id}
      aria-label={`Account: ${name}`} title={`Account: ${name}`} onClick={event => {
        const bounds = event.currentTarget.getBoundingClientRect()
        panel.current?.style.setProperty('--account-top', `${bounds.bottom}px`)
        panel.current?.style.setProperty('--account-right', `${window.innerWidth - bounds.right}px`)
      }}>
      <CircleUserRound size={22} aria-hidden="true" />
      <span>{name}</span>
    </button>
    <div className="account-popover" id={id} popover="auto" ref={panel} role="group" aria-label="Account details">
      <strong>{name}</strong>
      {user?.email && user.email !== name && <p>{user.email}</p>}
      <a className="account-action" href="/team/profile">Team profile</a>
      <button className="account-action" type="button" disabled={busy} onClick={changeSession}>
        <LogOut size={16} aria-hidden="true" />
        Sign out
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  </>
}
