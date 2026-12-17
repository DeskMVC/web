import { Bytes, doc, getFirestore, runTransaction, serverTimestamp, updateDoc } from 'firebase/firestore'
import { deleteObject, getBlob, getStorage, ref, uploadBytes } from 'firebase/storage'
import { app, requireSiteUser } from './firebaseAccount'

export const contributorLimits = { name: 80, bio: 1600, website: 300, image: 131072 }

export type ContributorFields = { name: string; bio: string; website: string }
export const emptyContributorImage = Bytes.fromUint8Array(new Uint8Array())
export type ContributorProfile = ContributorFields & {
  image: Bytes
  status: 'pending' | 'approved' | 'rejected'
}

const profileRef = (uid: string) => doc(getFirestore(app), 'contributors', uid)

async function requireContributor(uid: string) {
  const user = await requireSiteUser()
  if (user.uid !== uid) throw new Error('The active account has changed.')
  return user
}

export async function loadContributorProfile(uid: string) {
  const user = await requireContributor(uid)
  const ref = profileRef(uid)
  return runTransaction(ref.firestore, async transaction => {
    const existing = await transaction.get(ref)
    if (existing.exists()) return existing.data() as ContributorProfile

    const profile: ContributorProfile = {
      name: (user.displayName ?? '').trim().slice(0, contributorLimits.name),
      bio: '',
      website: '',
      image: emptyContributorImage,
      status: 'pending',
    }
    transaction.set(ref, { ...profile, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
    return profile
  })
}

export async function saveContributorProfile(uid: string, fields: ContributorFields, clearLegacyImage: boolean) {
  await requireContributor(uid)
  await updateDoc(profileRef(uid), {
    ...fields,
    ...(clearLegacyImage ? { image: emptyContributorImage } : {}),
    updatedAt: serverTimestamp(),
  })
}

function avatarRef(uid: string) {
  const storage = getStorage(app)
  storage.maxOperationRetryTime = 10_000
  storage.maxUploadRetryTime = 15_000
  return ref(storage, `contributors/${uid}/avatar.jpg`)
}

function avatarMissing(error: unknown) {
  return (error as { code?: string } | null)?.code === 'storage/object-not-found'
}

export async function loadContributorAvatar(uid: string) {
  await requireContributor(uid)
  try {
    return await getBlob(avatarRef(uid), contributorLimits.image)
  } catch (error) {
    if (!avatarMissing(error)) throw error
    return null
  }
}

export async function uploadContributorAvatar(uid: string, image: Blob) {
  await requireContributor(uid)
  await uploadBytes(avatarRef(uid), image, { contentType: 'image/jpeg', cacheControl: 'private, no-store' })
}

export async function removeContributorAvatar(uid: string) {
  await requireContributor(uid)
  try {
    await deleteObject(avatarRef(uid))
  } catch (error) {
    if (!avatarMissing(error)) throw error
  }
}

export async function prepareContributorImage(file: File) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
    throw new Error('Choose a JPEG, PNG, or WebP image up to 10 MB.')
  }
  const bitmap = await createImageBitmap(file)
  try {
    const size = Math.min(bitmap.width, bitmap.height)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = Math.min(256, size)
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Couldn’t prepare the image.')
    context.fillStyle = '#fff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(bitmap, (bitmap.width - size) / 2, (bitmap.height - size) / 2,
      size, size, 0, 0, canvas.width, canvas.height)
    const image = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.85))
    if (!image || image.size > contributorLimits.image) throw new Error('Couldn’t prepare the image.')
    return image
  } finally {
    bitmap.close()
  }
}
