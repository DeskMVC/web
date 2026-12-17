import { useEffect, useState } from 'react'
import { draftEvent, draftStorageKey } from '../contributionDraft'
import type { ContributionDraft } from '../firebaseChat'
import { Contribute } from './Contribute'

export function ContributionPage() {
  const [uid, setUid] = useState<string>()
  const [pluginProposalTitle, setPluginProposalTitle] = useState<string>()
  const [form, setForm] = useState<{ draft?: ContributionDraft; revision: number }>({ revision: 0 })

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('tag') === 'plugin') setPluginProposalTitle((params.get('title') ?? '').trim().slice(0, 100))
    let active = true
    let unsubscribe: (() => void) | undefined
    import('../firebaseAccount').then(({ watchChatUser }) => {
      if (active) unsubscribe = watchChatUser(user => setUid(user?.uid))
    }).catch(() => {
      if (active) setUid(undefined)
    })

    function receiveDraft(draft: ContributionDraft) {
      setForm(previous => ({ draft, revision: previous.revision + 1 }))
    }
    try {
      const draft = sessionStorage.getItem(draftStorageKey)
      if (draft) {
        sessionStorage.removeItem(draftStorageKey)
        receiveDraft(JSON.parse(draft))
      }
    } catch {
      // Continue with the default form if there is no readable draft.
    }
    const listener = (event: Event) => receiveDraft((event as CustomEvent<ContributionDraft>).detail)
    window.addEventListener(draftEvent, listener)
    return () => {
      active = false
      unsubscribe?.()
      window.removeEventListener(draftEvent, listener)
    }
  }, [])

  return <Contribute uid={uid} draft={form.draft} pluginProposalTitle={pluginProposalTitle} formRevision={form.revision}
    onSubmitted={() => setForm(previous => previous.revision === form.revision
      ? { revision: previous.revision }
      : previous)} />
}
