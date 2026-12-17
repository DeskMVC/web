import { ArrowUpRight, ChevronDown, ChevronUp } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { ContributionForm } from '../components/ContributionForm'
import type { ContributionDraft, ContributionPage, ContributionVote, VoteDirection } from '../firebaseChat'
import './Contribute.css'

type ListKind = 'pending' | 'community'

function useContributionPage(list: ListKind, revision: number | undefined) {
  const [page, setPage] = useState<ContributionPage>()
  const [loadingMore, setLoadingMore] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const request = useRef(0)

  useEffect(() => {
    if (revision === undefined) return
    const current = request.current
    setPage(undefined)
    setLoadError('')
    setLoadingMore(false)
    import('../firebaseChat').then(({ listContributions }) => listContributions(list))
      .then(result => {
        if (request.current === current) setPage(result)
      }).catch(() => {
        if (request.current === current) setLoadError('Couldn’t load contributions.')
      })
    return () => { request.current++ }
  }, [list, revision, attempt])

  async function loadMore() {
    if (!page?.next || loadingMore) return
    const current = request.current
    setLoadingMore(true)
    setLoadError('')
    try {
      const { listContributions } = await import('../firebaseChat')
      const result = await listContributions(list, page.next)
      if (request.current !== current) return
      setPage(previous => {
        if (!previous) return result
        const seen = new Set(previous.items.map(item => item.id))
        return { items: [...previous.items, ...result.items.filter(item => !seen.has(item.id))], next: result.next }
      })
    } catch {
      if (request.current === current) setLoadError('Couldn’t load more contributions.')
    } finally {
      if (request.current === current) setLoadingMore(false)
    }
  }

  return { page, setPage, loadingMore, loadError, loadMore, retry: () => setAttempt(value => value + 1) }
}

function ContributionList({ pendingRevision, onVote, focusVote }: {
  pendingRevision?: number
  onVote: (id: string, direction: VoteDirection | 0, control: VoteDirection) => Promise<ContributionVote>
  focusVote?: { id: string; direction: VoteDirection }
}) {
  const pending = useContributionPage('pending', pendingRevision)
  const approved = useContributionPage('community', 0)
  const [voteError, setVoteError] = useState('')
  const [voting, setVoting] = useState<string[]>([])

  async function vote(id: string, control: VoteDirection, selected: VoteDirection | 0) {
    if (voting.includes(id)) return
    setVoting(current => [...current, id])
    setVoteError('')
    try {
      const result = await onVote(id, selected === control ? 0 : control, control)
      approved.setPage(current => current && ({
        ...current,
        items: current.items.map(item => item.id === id ? { ...item, ...result } : item),
      }))
    } catch {
      setVoteError('Couldn’t add your vote. Try again.')
    } finally {
      setVoting(current => current.filter(item => item !== id))
    }
  }

  const approvedItems = approved.page?.items ?? []
  const approvedIds = new Set(approvedItems.map(item => item.id))
  const items = [
    ...(pending.page?.items ?? []).filter(item => !approvedIds.has(item.id)),
    ...approvedItems,
  ]
  const sources = pendingRevision === undefined
    ? [{ label: 'approved', source: approved }]
    : [{ label: 'pending', source: pending }, { label: 'approved', source: approved }]
  const loading = sources.some(({ source }) => !source.page && !source.loadError)

  return <section className="contribution-list" aria-labelledby="contributions-title">
    <h2 id="contributions-title">Contributions</h2>
    {loading && <p role="status">Loading contributions…</p>}
    {!items.length && sources.every(({ source }) => source.page && !source.loadError) && <p>No contributions yet.</p>}
    {items.length > 0 && <ul className="contribution-rows" role="list">
      {items.map(item => <li key={item.id}>
        <div className="contribution-entry">
          <div className="contribution-entry-copy">
            <p className="contribution-meta">{item.type}{item.tags?.includes('plugin') ? ' · plugin' : ''}{!approvedIds.has(item.id) ? ' · Pending review' : item.own ? ' · Yours' : ''}</p>
            <h3>{item.title}</h3>
            {item.details && <p className="contribution-details">{item.details}</p>}
          </div>
          {approvedIds.has(item.id) && <div className="contribution-votes">
            {!item.own && <button type="button" className="contribution-vote" title="Upvote"
              aria-label={`Upvote ${item.title}`} aria-pressed={item.direction === 1}
              aria-disabled={voting.includes(item.id)}
              autoFocus={focusVote?.id === item.id && focusVote.direction === 1}
              onClick={() => vote(item.id, 1, item.direction)}><ChevronUp size={17} aria-hidden="true" /></button>}
            <span aria-label={`Score: ${item.votes}`}>{item.votes}</span>
            {!item.own && <button type="button" className="contribution-vote" title="Downvote"
              aria-label={`Downvote ${item.title}`} aria-pressed={item.direction === -1}
              aria-disabled={voting.includes(item.id)}
              autoFocus={focusVote?.id === item.id && focusVote.direction === -1}
              onClick={() => vote(item.id, -1, item.direction)}><ChevronDown size={17} aria-hidden="true" /></button>}
          </div>}
        </div>
      </li>)}
    </ul>}
    {voteError && <p role="alert">{voteError}</p>}
    {sources.map(({ label, source }) => <div key={label} className="contribution-pagination">
      {source.loadError && <p role="alert">Couldn’t load {label} contributions. {!source.page &&
        <button type="button" onClick={source.retry}>Retry</button>}</p>}
      {source.page?.next && <button type="button" className="contribution-more" disabled={source.loadingMore}
        onClick={source.loadMore}>{source.loadingMore ? 'Loading…' : `Load more ${label}`}</button>}
    </div>)}
  </section>
}

export function Contribute({ uid, draft, pluginProposalTitle, formRevision = 0, onSubmitted }: {
  uid?: string
  draft?: ContributionDraft
  pluginProposalTitle?: string
  formRevision?: number
  onSubmitted?: () => void
}) {
  const [pendingRevision, setPendingRevision] = useState(0)
  const [refreshVote, setRefreshVote] = useState<{ id: string; direction: VoteDirection; revision: number }>()

  async function vote(id: string, direction: VoteDirection | 0, control: VoteDirection) {
    const { voteContribution } = await import('../firebaseChat')
    const result = await voteContribution(id, direction)
    if (!uid) setRefreshVote(current => ({ id, direction: control, revision: (current?.revision ?? 0) + 1 }))
    return result
  }

  return <div className="home contribute-page">
    <div className="site-container contribute-layout">
      <div>
        <div className="contribute-intro">
          <h1 className="contribute-title">Contribute to DeskMVC</h1>
          <p>
            DeskMVC is 100% agent-generated and human-directed. We're exploring a different model of
            open-source development, where anyone can contribute to the evolution of software without writing code.
          </p>
          <p>
            Tell us what's missing, report something that isn't working, or share an idea. Our development agents
            review contributions, evaluate proposals, and work on improvements to the framework.
          </p>
        </div>
        <section className="contribute-steps" aria-labelledby="contribute-steps-title">
          <h2 id="contribute-steps-title">How it works</h2>
          <ol>
            <li><strong>Contribute.</strong> Tell us what you need. You don't need to write a technical specification or implement a solution.</li>
            <li><strong>Review.</strong> Our agents evaluate contributions in the context of the framework, its architecture, and existing functionality.</li>
            <li><strong>Develop.</strong> Approved contributions enter our development workflow, where changes are implemented, tested, and documented.</li>
          </ol>
        </section>
      </div>
      <div>
        <ContributionForm key={`${pluginProposalTitle !== undefined}-${formRevision}`} draft={draft}
          pluginProposalTitle={pluginProposalTitle}
          onSubmitted={() => {
            setPendingRevision(revision => revision + 1)
            onSubmitted?.()
          }} />
        <section className="contribute-links" aria-labelledby="contribute-links-title">
          <h2 id="contribute-links-title">Open development</h2>
          <p>
            Our source code, issues, and pull requests are public. We believe the development process
            should be as open as the software itself. Anyone can follow our progress, review technical
            decisions, and participate in shaping the future of the framework.
          </p>
          <ul>
            <li><a href="https://github.com/DeskMVC/core">Browse the source <ArrowUpRight size={15} aria-hidden="true" /></a></li>
            <li><a href="https://github.com/DeskMVC/core/issues">View open issues <ArrowUpRight size={15} aria-hidden="true" /></a></li>
            <li><a href="https://github.com/DeskMVC/core/pulls">Review pull requests <ArrowUpRight size={15} aria-hidden="true" /></a></li>
          </ul>
        </section>
      </div>
      <ContributionList key={`${uid ?? ''}-${refreshVote?.revision ?? 0}`}
        pendingRevision={uid ? pendingRevision : undefined} onVote={vote} focusVote={refreshVote} />
    </div>
  </div>
}
