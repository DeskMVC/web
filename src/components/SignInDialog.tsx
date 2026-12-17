import { X } from 'lucide-react'
import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import type { ChatUser } from '../firebaseAccount'
import './ContributorAccount.css'

type Method = 'password' | 'create' | 'link' | 'complete'

const profilePath = '/team/profile'

function signInError(error: unknown, method: Method) {
  switch ((error as { code?: string } | null)?.code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return ''
    case 'auth/popup-blocked':
      return 'Allow pop-ups for this site and try Google again.'
    case 'auth/invalid-action-code':
    case 'auth/expired-action-code':
      return 'This link has expired or was already used. Request another email link.'
    case 'auth/invalid-email':
      return 'Enter a valid email address.'
    case 'auth/weak-password':
    case 'auth/password-does-not-meet-requirements':
      return 'Choose a stronger password.'
    case 'auth/too-many-requests':
      return 'Too many attempts. Wait a moment and try again.'
    case 'auth/operation-not-allowed':
      return 'This sign-in method is currently unavailable. Try another method.'
    default:
      if (method === 'complete') return 'Use the email address that received the link, or request a new link.'
      if (method === 'link') return 'Couldn’t send the link. Try again.'
      if (method === 'create') return 'Couldn’t create an account. If you already have one, sign in or use an email link.'
      return 'Couldn’t sign in. Check your credentials or try another method.'
  }
}

export function SignInDialog({ user }: { user: ChatUser | null | undefined }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [method, setMethod] = useState<Method>('password')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [emailLink, setEmailLink] = useState('')
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState({ error: '', notice: '' })

  useEffect(() => {
    function open(event: MouseEvent) {
      if (!(event.target instanceof Element) || !event.target.closest('[data-open-sign-in]')) return
      event.preventDefault()
      if (user && !emailLink) {
        if (location.pathname !== profilePath) location.assign(profilePath)
        return
      }
      if (!dialog.current?.open) dialog.current?.showModal()
    }
    document.addEventListener('click', open)
    return () => document.removeEventListener('click', open)
  }, [user, emailLink])

  useEffect(() => {
    if (location.pathname !== profilePath || !location.search) return
    let active = true
    import('../firebaseAccount').then(({ pendingEmailSignIn }) => {
      if (!active) return
      const link = pendingEmailSignIn()
      if (!link) return
      setEmailLink(link.url)
      setEmail(link.email)
      setMethod('complete')
      if (!dialog.current?.open) dialog.current?.showModal()
    }).catch(() => {})
    return () => { active = false }
  }, [])

  function select(next: Method) {
    if (method === 'complete' && next !== method) {
      history.replaceState(null, '', profilePath)
      setEmailLink('')
    }
    setMethod(next)
    setPassword('')
    setFeedback({ error: '', notice: '' })
  }

  async function submit(operation: Method | 'google') {
    if (busy) return
    setBusy(true)
    setFeedback({ error: '', notice: '' })
    try {
      const auth = await import('../firebaseAccount')
      if (operation === 'link') {
        await auth.sendSignInLink(email.trim())
        setFeedback({ error: '', notice: 'Check your email for a sign-in link.' })
        return
      }
      if (operation === 'google') await auth.signInWithGoogle()
      else if (operation === 'complete') await auth.completeEmailSignIn(email.trim(), emailLink)
      else await auth.signInWithPassword(email.trim(), password, operation === 'create')
      if (emailLink) location.replace(profilePath)
      else location.assign(profilePath)
    } catch (error) {
      setFeedback({ error: signInError(error, operation === 'google' ? 'password' : operation), notice: '' })
    } finally {
      setBusy(false)
    }
  }

  function submitForm(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    void submit(method)
  }

  const title = method === 'complete' ? 'Finish signing in' : method === 'create' ? 'Create an account' : 'Sign in to DeskMVC'

  return <dialog className="contributor-dialog" ref={dialog} aria-labelledby="contributor-sign-in-title"
    onCancel={event => { if (busy) event.preventDefault() }}
    onClose={() => {
      if (!emailLink) setMethod('password')
      setPassword('')
      setFeedback({ error: '', notice: '' })
    }}>
    <header className="contributor-form-heading">
      <h2 id="contributor-sign-in-title">{title}</h2>
      <button className="contributor-close" type="button" aria-label="Close sign-in dialog" title="Close"
        disabled={busy} onClick={() => dialog.current?.close()}><X size={20} aria-hidden="true" /></button>
    </header>
    {method !== 'complete' && <button className="contributor-secondary" type="button" disabled={busy}
      onClick={() => void submit('google')}>Continue with Google</button>}
    <form className="contributor-form" onSubmit={submitForm}>
      <label>Email address
        <input type="email" name="email" autoComplete="email" required value={email}
          disabled={busy} onChange={event => setEmail(event.target.value)} />
      </label>
      {(method === 'create' || method === 'password') && <label>Password
        <input type="password" name="password" autoComplete={method === 'create' ? 'new-password' : 'current-password'}
          minLength={method === 'create' ? 6 : undefined} required value={password}
          disabled={busy} onChange={event => setPassword(event.target.value)} />
      </label>}
      {feedback.error && <p className="contributor-error" role="alert">{feedback.error}</p>}
      {feedback.notice && <p role="status">{feedback.notice}</p>}
      <button className="contributor-primary" type="submit" disabled={busy}>
        {busy ? 'Working…' : method === 'link' ? 'Send sign-in link' : method === 'create' ? 'Create account' : 'Sign in'}
      </button>
    </form>
    <div className="contributor-sign-in-options">
      {method !== 'password' && <button type="button" disabled={busy} onClick={() => select('password')}>Use a password</button>}
      {method === 'password' && <button type="button" disabled={busy} onClick={() => select('create')}>Create an account</button>}
      {method !== 'link' && <button type="button" disabled={busy} onClick={() => select('link')}>
        {method === 'complete' ? 'Request a new link' : 'Use an email link'}
      </button>}
    </div>
  </dialog>
}
