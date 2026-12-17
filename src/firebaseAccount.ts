import { initializeApp } from 'firebase/app'
import {
  createUserWithEmailAndPassword, getAuth, GoogleAuthProvider, isSignInWithEmailLink, onIdTokenChanged,
  sendSignInLinkToEmail, signInWithEmailAndPassword, signInWithEmailLink, signInWithPopup, signOut, type User,
} from 'firebase/auth'

export const app = initializeApp({
  apiKey: 'AIzaSyBZGI38Eq0zaF7-Yw7UIZYRDFvsoQrUr-U',
  authDomain: 'deskmvc.firebaseapp.com',
  projectId: 'deskmvc',
  storageBucket: 'deskmvc.firebasestorage.app',
  appId: '1:570302121452:web:1c8e34e779587c20c22cc9',
})

export type ChatUser = Pick<User, 'uid' | 'displayName' | 'email'>

export function watchChatUser(receive: (user: ChatUser | null) => void) {
  return onIdTokenChanged(getAuth(app), user => {
    receive(user && !user.isAnonymous ? {
      uid: user.uid, displayName: user.displayName, email: user.email,
    } : null)
  })
}

export function signInWithGoogle() {
  return signInWithPopup(getAuth(app), new GoogleAuthProvider())
}

export function signInWithPassword(email: string, password: string, create: boolean) {
  const auth = getAuth(app)
  return create ? createUserWithEmailAndPassword(auth, email, password) : signInWithEmailAndPassword(auth, email, password)
}

const signInEmailKey = 'deskmvc.sign-in-email'

export async function sendSignInLink(email: string) {
  await sendSignInLinkToEmail(getAuth(app), email, {
    url: new URL('/team/profile', window.location.origin).href,
    handleCodeInApp: true,
  })
  try {
    localStorage.setItem(signInEmailKey, email)
  } catch {
    // The recipient can enter their email when opening the link.
  }
}

export function pendingEmailSignIn() {
  const url = window.location.href
  if (!isSignInWithEmailLink(getAuth(app), url)) return
  let email = ''
  try {
    email = localStorage.getItem(signInEmailKey) ?? ''
  } catch {
    // The recipient can enter their email when opening the link.
  }
  return { url, email }
}

export async function completeEmailSignIn(email: string, url: string) {
  const credential = await signInWithEmailLink(getAuth(app), email, url)
  try {
    localStorage.removeItem(signInEmailKey)
  } catch {
    // The session has already started.
  }
  return credential
}

export async function requireSiteUser() {
  const auth = getAuth(app)
  await auth.authStateReady()
  const user = auth.currentUser
  if (!user || user.isAnonymous) throw new Error('Sign in to continue.')
  return user
}

export function signOutChatUser() {
  return signOut(getAuth(app))
}
