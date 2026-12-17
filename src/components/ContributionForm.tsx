import { useEffect, useRef, useState, type FormEvent } from 'react'
import { trackEvent } from '../analytics'
import type { ContributionDraft } from '../firebaseChat'

const contributionTypes = ['Feature request', 'Bug report', 'Idea']
const submissionError = 'We couldn’t submit your contribution. Please try again.'

const emptyFields = { type: contributionTypes[0], title: '', details: '' }

export function ContributionForm({ draft, pluginProposalTitle, onSubmitted }: {
  draft?: ContributionDraft
  pluginProposalTitle?: string
  onSubmitted: () => void
}) {
  const submission = useRef<{ id: string; page: string }>(undefined)
  const titleInput = useRef<HTMLInputElement>(null)
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<{ note: string; error?: boolean }>()
  const pluginProposal = pluginProposalTitle !== undefined
  const [fields, setFields] = useState(() => pluginProposal
    ? { ...emptyFields, title: pluginProposalTitle }
    : draft
    ? { type: draft.type, title: draft.title, details: draft.body }
    : emptyFields)

  useEffect(() => {
    if (draft || pluginProposal) titleInput.current?.focus({ preventScroll: true })
  }, [draft, pluginProposal])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    const title = fields.title.trim()
    if (!title) {
      setFeedback({ note: 'Enter a title before continuing.', error: true })
      return
    }

    const page = window.location.pathname
    if (submission.current?.page !== page) submission.current = { id: crypto.randomUUID(), page }
    const submissionId = submission.current.id
    setSubmitting(true)
    setFeedback(undefined)
    try {
      const { submitContribution } = await import('../firebaseChat')
      const { note } = await submitContribution({
        submissionId,
        type: fields.type,
        title,
        details: fields.details,
        page,
        ...(pluginProposal ? { tags: ['plugin'] } : {}),
      })
      trackEvent('contribution_submitted', { contribution_type: fields.type })
      setFields(emptyFields)
      submission.current = undefined
      setFeedback({ note })
      onSubmitted()
    } catch (error) {
      const failure = error as { code?: string; message?: string } | null
      const actionable = failure?.code === 'functions/failed-precondition' ||
        failure?.code === 'functions/invalid-argument'
      setFeedback({ note: (actionable && failure?.message) || submissionError, error: true })
    } finally {
      setSubmitting(false)
    }
  }

  return <div id="contribution-form" className="contribute-form">
    <form aria-label="Submit a contribution" onSubmit={submit} onChange={() => {
      submission.current = undefined
      setFeedback(undefined)
    }}>
      <label htmlFor="contribution-type">Contribution type</label>
      <select id="contribution-type" name="type" disabled={submitting || pluginProposal} value={fields.type}
        onChange={event => setFields({ ...fields, type: event.target.value })}>
        {contributionTypes.map(option => <option key={option}>{option}</option>)}
      </select>
      {pluginProposal && <p>Tag <code>plugin</code></p>}
      <label htmlFor="contribution-title">{pluginProposal ? 'What plugin would you like to see?' : 'What do you want to do?'}</label>
      <input id="contribution-title" ref={titleInput} name="title" type="text" maxLength={100} required disabled={submitting}
        value={fields.title} onChange={event => setFields({ ...fields, title: event.target.value })} />
      <label htmlFor="contribution-details">Add any additional details (optional)</label>
      <textarea id="contribution-details" name="details" rows={5} maxLength={8000} disabled={submitting}
        value={fields.details} onChange={event => setFields({ ...fields, details: event.target.value })} />
      <button className="contribute-submit" type="submit" disabled={submitting}>
        {submitting ? 'Reviewing…' : 'Submit contribution'}
      </button>
      <div role="status">
        {feedback && !feedback.error && <div className="contribute-thanks">
          <strong>Thanks for contributing to DeskMVC!</strong>
          <p>{feedback.note}</p>
        </div>}
      </div>
      {feedback?.error && <p className="contribute-error" role="alert">{feedback.note}</p>}
    </form>
  </div>
}
