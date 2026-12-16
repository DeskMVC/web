import { useEffect, useState } from 'react'
import { X } from 'lucide-react'

const storageKey = 'deskmvc-beta-notice-dismissed'

export function BetaNotice() {
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    try {
      setDismissed(localStorage.getItem(storageKey) === 'true')
    } catch {
      // The notice stays visible when browser storage is unavailable.
    }
  }, [])

  if (dismissed) return null

  function dismiss() {
    setDismissed(true)
    try {
      localStorage.setItem(storageKey, 'true')
    } catch {
      // Dismissal still applies to the current page when storage is unavailable.
    }
  }

  return <aside className="beta-notice" aria-label="Project status">
    <div className="site-container beta-notice-inner">
      <p><strong>DeskMVC is in early development.</strong> Try it out, share your feedback and help shape the future of the framework.</p>
      <button type="button" onClick={dismiss} aria-label="Dismiss beta notice">
        <X size={18} aria-hidden="true" />
      </button>
    </div>
  </aside>
}
