import { getApps, initializeApp } from 'firebase/app';
import {
  connectAuthEmulator,
  getAuth,
  GoogleAuthProvider,
} from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { connectFunctionsEmulator, getFunctions } from 'firebase/functions';
import { env } from './env';

const firebaseConfig = {
  apiKey: env.firebase.apiKey || 'demo-api-key',
  authDomain: env.firebase.authDomain || 'demo-project.firebaseapp.com',
  projectId: env.firebase.projectId || 'demo-project',
  storageBucket: env.firebase.storageBucket || 'demo-project.appspot.com',
  messagingSenderId: env.firebase.messagingSenderId || '000000000000',
  appId: env.firebase.appId || '1:000000000000:web:demo',
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const db = getFirestore(app);
export const functions = getFunctions(app);

let emulatorsConnected = false;
if (env.useEmulators && !emulatorsConnected) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
  connectFunctionsEmulator(functions, '127.0.0.1', 5001);
  emulatorsConnected = true;
}

export default app;
