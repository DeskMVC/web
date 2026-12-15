import { useEffect, useRef, useState } from 'react'
import { ArrowRight, X } from 'lucide-react'
import './ContributePanel.css'

const newIssueUrl = 'https://github.com/DeskMVC/core/issues/new'
const contributionTemplates = {
  'Feature request': 'feature-request.md',
  'Bug report': 'bug-report.md',
  Idea: 'idea.md',
} as const
type ContributionType = keyof typeof contributionTemplates

export const contributePanelId = 'contribute-panel'

export function openContributePanel() {
  const dialog = document.getElementById(contributePanelId)
  if (dialog instanceof HTMLDialogElement) dialog.showModal()
}

export function ContributePanel() {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleInput = useRef<HTMLInputElement>(null)
  const feedbackTimer = useRef<number>(undefined)
  const [type, setType] = useState<ContributionType>('Feature request')
  const [title, setTitle] = useState('')
  const [showThanks, setShowThanks] = useState(false)
  const summary = title.trim()

  useEffect(() => () => window.clearTimeout(feedbackTimer.current), [])

  return <>
    <button className="contribute-trigger" type="button" aria-haspopup="dialog" aria-controls={contributePanelId}
      onClick={openContributePanel}>
      Contribute <ArrowRight size={16} aria-hidden="true" />
    </button>
    <dialog ref={dialog} id={contributePanelId} className="contribute-panel" aria-labelledby="contribute-title">
      <div className="contribute-heading">
        <h2 id="contribute-title">Contribute to DeskMVC</h2>
        <button className="contribute-close" type="button" aria-label="Close contribution panel" title="Close"
          onClick={() => dialog.current?.close()}><X size={21} aria-hidden="true" /></button>
      </div>
      <p>DeskMVC is 100% agent-generated and human-directed. Help shape its development by submitting bugs, ideas and feature requests.</p>
      <form action={newIssueUrl} method="get" target="_blank" rel="noopener noreferrer" onSubmit={event => {
        if (!summary) {
          event.preventDefault()
          titleInput.current?.setCustomValidity('Enter a title before continuing.')
          titleInput.current?.reportValidity()
          return
        }

        const form = event.currentTarget
        window.clearTimeout(feedbackTimer.current)
        // Wait for the browser to collect the issue draft before clearing it.
        feedbackTimer.current = window.setTimeout(() => {
          form.reset()
          setType('Feature request')
          setTitle('')
          setShowThanks(true)
          feedbackTimer.current = window.setTimeout(() => setShowThanks(false), 6000)
        }, 0)
      }}>
        <label htmlFor="contribution-type">Contribution type</label>
        <select id="contribution-type" value={type} onChange={event => setType(event.target.value as ContributionType)}>
          {Object.keys(contributionTemplates).map(option => <option key={option}>{option}</option>)}
        </select>
        <input type="hidden" name="template" value={contributionTemplates[type]} />
        <input type="hidden" name="title" value={`[${type}] ${summary}`} />
        <label htmlFor="contribution-title">What do you want to do?</label>
        <input ref={titleInput} id="contribution-title" type="text" value={title} maxLength={100} required
          onChange={event => {
            event.target.setCustomValidity('')
            setTitle(event.target.value)
          }} />
        <label htmlFor="contribution-details">Add any additional details (optional)</label>
        <textarea id="contribution-details" name="body" rows={5} maxLength={8000} />
        <button className="contribute-submit" type="submit">
          <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.49c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.06-.49.06-.49.8.06 1.23.82 1.23.82.71 1.22 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.01.08-2.11 0 0 .67-.21 2.2.82a7.68 7.68 0 0 1 4 0c1.53-1.03 2.2-.82 2.2-.82.44 1.1.16 1.91.08 2.11.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.74.54 1.48v2.33c0 .21.15.46.55.38A8 8 0 0 0 8 0Z" />
          </svg>
          Submit on GitHub
        </button>
        <div role="status">
          {showThanks && <p className="contribute-thanks">Thanks for contributing! Review and submit your draft in the GitHub tab.</p>}
        </div>
        <p className="contribute-caption">GitHub opens in a new tab so you can review and submit your public issue.</p>
      </form>
    </dialog>
  </>
}
