import { FieldValue } from 'firebase-admin/firestore';
import { logger } from 'firebase-functions/v2';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { adminAuth, db } from '../utils/admin';
import { assertValidDocId } from '../utils/validators';

// Admin-only callable to update Auth custom claims and Firestore user role.
export const setUserRole = onCall({ cors: true }, async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Authentication required.');
  }

  const callerUid = request.auth.uid;
  const callerSnap = await db.collection('users').doc(callerUid).get();
  if (!callerSnap.exists || callerSnap.data()?.role !== 'admin') {
    throw new HttpsError('permission-denied', 'Admin privileges required.');
  }

  const targetUid = assertValidDocId(request.data?.targetUid, 'targetUid');
  const role = request.data?.role;

  if (role !== 'customer' && role !== 'admin') {
    throw new HttpsError('invalid-argument', 'Role must be "customer" or "admin".');
  }

  if (targetUid === callerUid && role !== 'admin') {
    throw new HttpsError(
      'failed-precondition',
      'Admins cannot demote their own account.'
    );
  }

  try {
    await adminAuth.setCustomUserClaims(targetUid, { admin: role === 'admin' });
    if (role !== 'admin') {
      await adminAuth.revokeRefreshTokens(targetUid);
    }
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === 'auth/user-not-found') {
      throw new HttpsError('not-found', 'Target user does not exist.');
    }
    throw err;
  }

  await db.collection('users').doc(targetUid).set(
    {
      role,
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  logger.info('Updated user role', { callerUid, targetUid, role });
  return { targetUid, role };
});
