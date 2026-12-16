import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, onIdTokenChanged, signInWithPopup, signOut, type User } from 'firebase/auth'

export const app = initializeApp({
  apiKey: 'AIzaSyBZGI38Eq0zaF7-Yw7UIZYRDFvsoQrUr-U',
  authDomain: 'deskmvc.firebaseapp.com',
  projectId: 'deskmvc',
  appId: '1:570302121452:web:1c8e34e779587c20c22cc9',
})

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
