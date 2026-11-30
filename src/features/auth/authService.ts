import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '@/config/firebase';
import { isFirebaseConfigured } from '@/config/env';

export async function signInWithGoogle(): Promise<User> {
  if (!isFirebaseConfigured && import.meta.env.VITE_USE_FIREBASE_EMULATORS !== 'true') {
    throw new Error(
      'Firebase is not configured yet. Copy .env.example to .env.local and add your Firebase project credentials.'
    );
  }
  const result = await signInWithPopup(auth, googleProvider);
  await ensureUserProfile(result.user);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

// Rules enforce role === 'customer' on create and block client role changes.
export async function ensureUserProfile(user: User): Promise<void> {
  const userRef = doc(db, 'users', user.uid);
  const snap = await getDoc(userRef);

  if (!snap.exists()) {
    await setDoc(userRef, {
      uid: user.uid,
      email: user.email ?? '',
      displayName: user.displayName ?? 'Customer',
      photoURL: user.photoURL ?? '',
      role: 'customer',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    await setDoc(
      userRef,
      {
        email: user.email ?? '',
        displayName: user.displayName ?? 'Customer',
        photoURL: user.photoURL ?? '',
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  }
}
