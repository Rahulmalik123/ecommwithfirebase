import { FieldValue } from 'firebase-admin/firestore';
import { logger } from 'firebase-functions/v2';
import * as functionsV1 from 'firebase-functions/v1';
import { db } from '../utils/admin';

export const onUserCreated = functionsV1.auth.user().onCreate(async (user) => {
  const userRef = db.collection('users').doc(user.uid);
  const existing = await userRef.get();
  if (existing.exists) return;

  await userRef.set({
    uid: user.uid,
    email: user.email ?? '',
    displayName: user.displayName ?? 'Customer',
    photoURL: user.photoURL ?? '',
    role: 'customer',
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  logger.info('Created Firestore profile for user', { uid: user.uid });
});

export const onUserDeleted = functionsV1.auth.user().onDelete(async (user) => {
  await Promise.all([
    db.recursiveDelete(db.collection('carts').doc(user.uid)),
    db.collection('users').doc(user.uid).delete(),
  ]);
  logger.info('Cleaned up Firestore data for deleted user', { uid: user.uid });
});
