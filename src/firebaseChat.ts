import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, linkWithPopup, onIdTokenChanged, signInAnonymously, signInWithPopup, signOut, type User, type UserCredential } from 'firebase/auth'
import {
  collection, doc, documentId, endAt, getDoc, getDocs, getFirestore, limit, onSnapshot,
  orderBy, query, startAfter, startAt, Timestamp, where, type QueryDocumentSnapshot,
} from 'firebase/firestore'
import { getFunctions, httpsCallable } from 'firebase/functions'

const app = initializeApp({
  apiKey: 'AIzaSyBZGI38Eq0zaF7-Yw7UIZYRDFvsoQrUr-U',
  authDomain: 'deskmvc.firebaseapp.com',
  projectId: 'deskmvc',
  appId: '1:570302121452:web:1c8e34e779587c20c22cc9',
})

export type ChatCursor = {
  id: string
  seconds: number
  nanoseconds: number
}

export type ContributionDraft = {
  type: 'Feature request' | 'Bug report' | 'Idea'
  title: string
  body: string
}

export type Contribution = {
  id: string
  type: ContributionDraft['type']
  title: string
  details: string
  own: boolean
  votes: number
  direction: VoteDirection | 0
}

export type VoteDirection = 1 | -1
export type ContributionVote = { votes: number; direction: VoteDirection | 0 }

export type ContributionPage = { items: Contribution[]; next: QueryDocumentSnapshot | null }

const contributionPageSize = 20

export async function listContributions(list: 'community' | 'pending', after?: QueryDocumentSnapshot): Promise<ContributionPage> {
  const auth = getAuth(app)
  await auth.authStateReady()
  const uid = auth.currentUser?.uid
  const pending = list === 'pending'
  if (pending && !uid) return { items: [], next: null }
  const db = getFirestore(app)
  const issues = collection(db, 'issues')
  const source = pending
    ? query(issues, where('uid', '==', uid), where('status', 'in', ['new', 'pending']))
    : collection(db, 'communityContributions')
  const snapshot = await getDocs(query(source, orderBy('createdAt', 'desc'), orderBy(documentId(), 'desc'),
    ...(after ? [startAfter(after)] : []), limit(contributionPageSize + 1)))
  const rows = snapshot.docs.slice(0, contributionPageSize)
  const ownedIds = pending ? new Set(rows.map(row => row.id)) : new Set<string>()
  if (!pending && uid && rows.length) {
    const first = rows[0]
    const last = rows[rows.length - 1]
    const owned = await getDocs(query(issues, where('uid', '==', uid),
      where('status', 'in', ['approved', 'published']),
      orderBy('createdAt', 'desc'), orderBy(documentId(), 'desc'),
      startAt(first.get('createdAt'), first.id), endAt(last.get('createdAt'), last.id),
      limit(contributionPageSize)))
    owned.docs.forEach(row => ownedIds.add(row.id))
  }

  const items = await Promise.all(rows.map(async row => {
    const { type, title, details, votes } = row.data()
    const own = ownedIds.has(row.id)
    const vote = !pending && uid && !own ? await getDoc(doc(issues, row.id, 'votes', uid)) : undefined
    const direction: VoteDirection | 0 = !vote?.exists() ? 0 : vote.get('direction') === -1 ? -1 : 1
    return { id: row.id, type, title, details: details ?? '', own, votes: votes ?? 0, direction }
  }))
  return { items, next: snapshot.size > contributionPageSize ? rows[rows.length - 1] : null }
}

export async function voteContribution(id: string, direction: VoteDirection | 0) {
  await getSiteUser()
  const vote = httpsCallable<{ id: string; direction: VoteDirection | 0 }, ContributionVote>(
    getFunctions(app), 'voteContribution',
  )
  return (await vote({ id, direction })).data
}

export type ChatMessage = {
  id: string
  cursor?: ChatCursor
  role: 'user' | 'assistant'
  kind?: 'progress'
  content: string
  clientMessageId?: string
  truncated?: boolean
  contributionDraft?: ContributionDraft
  links?: { path: string; label: string }[]
}

export type ChatSession = {
  uid: string
  isGuest: boolean
  createGoogleAccount: () => Promise<void>
  signInWithGoogle: () => Promise<void>
  listen: (receive: (messages: ChatMessage[]) => void, onError: (error: Error) => void) => () => void
  send: (message: string, clientMessageId: string) => Promise<unknown>
}

let guestSignIn: Promise<UserCredential> | undefined

export type ChatUser = Pick<User, 'uid' | 'displayName' | 'email' | 'isAnonymous'>

export function watchChatUser(receive: (user: ChatUser | null) => void) {
  return onIdTokenChanged(getAuth(app), user => {
    receive(user && {
      uid: user.uid, displayName: user.displayName, email: user.email, isAnonymous: user.isAnonymous,
    })
  })
}

export async function signInWithGoogle() {
  await signInWithPopup(getAuth(app), new GoogleAuthProvider())
}

export function signOutChatUser() {
  return signOut(getAuth(app))
}

async function getSiteUser() {
  const auth = getAuth(app)
  await auth.authStateReady()
  let user = auth.currentUser
  if (!user) {
    guestSignIn ??= signInAnonymously(auth).finally(() => { guestSignIn = undefined })
    user = (await guestSignIn).user
  }
  return user
}

export async function submitContribution(contribution: {
  submissionId: string
  type: string
  title: string
  details: string
  page: string
}) {
  await getSiteUser()
  const submit = httpsCallable<typeof contribution, { id: string; note: string }>(
    getFunctions(app), 'contribute', { timeout: 30000 },
  )
  return (await submit(contribution)).data
}

export async function connectChat(): Promise<ChatSession> {
  const user = await getSiteUser()

  const history = query(collection(getFirestore(app), 'messages'),
    where('uid', '==', user.uid), orderBy('createdAt', 'desc'), limit(50))
  const send = httpsCallable<{ message: string; clientMessageId: string }, { reply: string; truncated: boolean }>(
    getFunctions(app), 'agents-chat',
  )

  return {
    uid: user.uid,
    isGuest: user.isAnonymous,
    createGoogleAccount: async () => {
      const linked = await linkWithPopup(user, new GoogleAuthProvider())
      await linked.user.getIdToken(true)
    },
    signInWithGoogle,
    listen: (receive, onError) => onSnapshot(history, snapshot => {
      receive(snapshot.docs.map(doc => {
        const { role, kind, content, clientMessageId, truncated, createdAt, contributionDraft, links } = doc.data()
        const { type, title, body } = contributionDraft ?? {}
        return {
          id: doc.id, role, kind, content, clientMessageId, truncated,
          links: Array.isArray(links) ? links.filter(link =>
            typeof link?.path === 'string' && /^\/(?:[a-zA-Z0-9._-]+(?:\/[a-zA-Z0-9._-]+)*)?$/.test(link.path) &&
            typeof link.label === 'string' && link.label.trim(),
          ) : undefined,
          contributionDraft: (type === 'Feature request' || type === 'Bug report' || type === 'Idea') &&
            typeof title === 'string' && typeof body === 'string'
            ? { type, title, body }
            : undefined,
          cursor: createdAt instanceof Timestamp
            ? { id: doc.id, seconds: createdAt.seconds, nanoseconds: createdAt.nanoseconds }
            : undefined,
        }
      }).reverse())
    }, onError),
    send: (message, clientMessageId) => send({ message, clientMessageId }),
  }
}
