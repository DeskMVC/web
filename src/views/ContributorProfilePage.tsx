import { useEffect, useState, type SubmitEvent } from 'react'
import type { ChatUser } from '../firebaseAccount'
import type { ContributorProfile } from '../firebaseContributor'
import '../components/ContributorAccount.css'

function profileError(error: unknown, action: 'load' | 'save') {
  const code = (error as { code?: string } | null)?.code
  if (code?.startsWith('storage/')) {
    return 'Your profile details were saved, but the photo could not be updated. Try saving the photo again.'
  }
  if (code === 'permission-denied') {
    return 'You’re signed in, but the database denied access to your contributor profile. Contact DeskMVC support if this persists.'
  }
  if (code === 'unavailable' || code === 'deadline-exceeded') {
    return 'Couldn’t reach the profile database. Check your connection and try again.'
  }
  return `Couldn’t ${action} your profile. Try again.`
}

export function ContributorProfilePage() {
  const [user, setUser] = useState<ChatUser | null>()
  const [authError, setAuthError] = useState(false)
  const [emailCallback, setEmailCallback] = useState(false)

  useEffect(() => {
    let active = true
    let unsubscribe: (() => void) | undefined
    import('../firebaseAccount').then(account => {
      if (!active) return
      setEmailCallback(Boolean(account.pendingEmailSignIn()))
      unsubscribe = account.watchChatUser(setUser)
    }).catch(() => { if (active) setAuthError(true) })
    return () => { active = false; unsubscribe?.() }
  }, [])

  return <div className="home">
    <section className="site-container examples-page contributor-profile" aria-labelledby="contributor-profile-title">
      <a href="/team" className="docs-back">Team</a>
      <h1 id="contributor-profile-title">Team profile</h1>
      {authError ? <p className="contributor-error" role="alert">Couldn’t load sign-in. Reload the page to try again.</p> :
        emailCallback ? <div className="contributor-profile-fields">
          <p>Finish signing in with the link sent to your email address.</p>
          <button type="button" className="contributor-primary" data-open-sign-in>Continue sign-in</button>
        </div> :
        user === undefined ? <p role="status">Loading your account…</p> :
        user ? <ProfileEditor key={user.uid} uid={user.uid} /> : <div className="contributor-profile-fields">
          <p>Sign in to create or edit your contributor profile.</p>
          <button type="button" className="contributor-primary" data-open-sign-in>Sign in</button>
        </div>}
    </section>
  </div>
}

function ProfileEditor({ uid }: { uid: string }) {
  const [profile, setProfile] = useState<ContributorProfile>()
  const [libs, setLibs] = useState<typeof import('../firebaseContributor')>()
  const [attempt, setAttempt] = useState(0)
  const [busy, setBusy] = useState(false)
  const [imageFile, setImageFile] = useState<File>()
  const [storedImage, setStoredImage] = useState<Blob | null>()
  const [photoError, setPhotoError] = useState(false)
  const [removeImage, setRemoveImage] = useState(false)
  const [feedback, setFeedback] = useState({ error: '', notice: '' })
  const [preview, setPreview] = useState('')

  useEffect(() => {
    let active = true
    setFeedback({ error: '', notice: '' })
    import('../firebaseContributor').then(async api => {
      const profile = await api.loadContributorProfile(uid)
      if (active) {
        setLibs(api)
        setProfile(profile)
      }
    }).catch(error => {
      if (active) setFeedback({ error: profileError(error, 'load'), notice: '' })
    })
    return () => { active = false }
  }, [uid, attempt])

  useEffect(() => {
    if (!libs) return
    let active = true
    libs.loadContributorAvatar(uid).then(image => {
      if (active) setStoredImage(image)
    }).catch(() => {
      if (active) setPhotoError(true)
    })
    return () => { active = false }
  }, [uid, libs])

  useEffect(() => {
    const image = imageFile ?? storedImage
    if (!image || removeImage) {
      setPreview('')
      return
    }
    const url = URL.createObjectURL(image)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [imageFile, storedImage, removeImage])

  if (!profile || !libs) {
    return feedback.error ? <div className="contributor-profile-fields">
      <p className="contributor-error" role="alert">{feedback.error}</p>
      <button className="contributor-secondary" type="button" onClick={() => setAttempt(attempt + 1)}>Retry</button>
    </div> : <p role="status">Loading your contributor profile…</p>
  }

  const current = profile
  const api = libs
  const photoLoading = storedImage === undefined && !photoError
  const encoded = removeImage ? '' : current.image.toBase64()
  const portrait = removeImage ? '' : preview || (encoded && `data:image/jpeg;base64,${encoded}`)

  async function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const name = current.name.trim()
    const website = current.website.trim()
    if (!name || (website && !/^https?:\/\/[^\s]+$/.test(website))) {
      setFeedback({ error: !name ? 'Enter your display name.' : 'Enter a website URL starting with https:// or http://.', notice: '' })
      return
    }
    setBusy(true)
    setFeedback({ error: '', notice: '' })
    try {
      let image: Blob | undefined
      if (imageFile) {
        try {
          image = await api.prepareContributorImage(imageFile)
        } catch (error) {
          setFeedback({ error: error instanceof Error && error.message.startsWith('Choose a JPEG')
            ? error.message : 'Couldn’t read this image. Choose another JPEG, PNG, or WebP.', notice: '' })
          return
        }
      }
      const fields = { name, bio: current.bio.trim(), website }
      await api.saveContributorProfile(uid, fields, removeImage)
      setProfile({ ...current, ...fields, image: removeImage ? api.emptyContributorImage : current.image })
      if (image) {
        await api.uploadContributorAvatar(uid, image)
        setStoredImage(image)
        setPhotoError(false)
      } else if (removeImage) {
        await api.removeContributorAvatar(uid)
        setStoredImage(null)
        setPhotoError(false)
      }
      setImageFile(undefined)
      setRemoveImage(false)
      const input = form.elements.namedItem('profile-image')
      if (input instanceof HTMLInputElement) input.value = ''
      setFeedback({ error: '', notice: 'Profile saved.' })
    } catch (error) {
      setFeedback({ error: profileError(error, 'save'), notice: '' })
    } finally {
      setBusy(false)
    }
  }

  return <div className="contributor-profile-fields">
    <p>Status <strong className="contributor-status">{current.status}</strong></p>
    {current.status === 'pending' && <p>Your profile is pending review.</p>}
    <form className="contributor-form" onSubmit={save} onChange={() => setFeedback({ error: '', notice: '' })}>
      <label>Display name
        <input name="name" required maxLength={api.contributorLimits.name} value={current.name} disabled={busy}
          onChange={event => setProfile({ ...current, name: event.target.value })} autoComplete="name" />
      </label>
      <label>Bio
        <textarea name="bio" rows={5} maxLength={api.contributorLimits.bio} value={current.bio} disabled={busy}
          onChange={event => setProfile({ ...current, bio: event.target.value })} />
      </label>
      <label>Website (optional)
        <input name="website" type="url" maxLength={api.contributorLimits.website} value={current.website} disabled={busy}
          onChange={event => setProfile({ ...current, website: event.target.value })} autoComplete="url" />
      </label>
      <div className="contributor-profile-image">
        {portrait && <img src={portrait} alt="Profile image preview" width={64} height={64} />}
        <label>Profile image
          <input name="profile-image" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy || photoLoading}
            onChange={event => {
              setImageFile(event.target.files?.[0])
              setRemoveImage(false)
            }} />
        </label>
      </div>
      {photoError && <p className="contributor-error" role="status">Couldn’t load your stored photo. You can replace or remove it.</p>}
      {!removeImage && (portrait || photoError) && <button className="contributor-secondary" type="button" disabled={busy || photoLoading} onClick={event => {
        const input = event.currentTarget.form?.elements.namedItem('profile-image')
        if (input instanceof HTMLInputElement) input.value = ''
        setImageFile(undefined)
        setRemoveImage(true)
      }}>Remove image</button>}
      {removeImage && <p role="status">The photo will be removed when you save.</p>}
      {feedback.error && <p className="contributor-error" role="alert">{feedback.error}</p>}
      {feedback.notice && <p role="status">{feedback.notice}</p>}
      <button className="contributor-primary" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button>
    </form>
  </div>
}
