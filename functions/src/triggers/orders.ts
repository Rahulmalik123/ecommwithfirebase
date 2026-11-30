import { FieldValue } from 'firebase-admin/firestore';
import { logger } from 'firebase-functions/v2';
import { onDocumentUpdated } from 'firebase-functions/v2/firestore';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { db } from '../utils/admin';
import { validateOrderItems, validateShippingAddress } from '../utils/validators';

interface VerifiedOrderItem {
  productId: string;
  name: string;
  price: number;
  imageUrl: string;
  quantity: number;
  lineTotal: number;
}

const TAX_RATE = 0.08;
const FREE_SHIPPING_THRESHOLD = 100;
const FLAT_SHIPPING_FEE = 9.99;

function roundCurrency(amount: number): number {
  return Math.round(amount * 100) / 100;
}

// Verifies auth, computes totals from Firestore prices, and decrements stock atomically.
export const createOrder = onCall({ cors: true }, async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'You must be signed in to place an order.');
  }

  const uid = request.auth.uid;
  const itemsInput = validateOrderItems(request.data?.items);
  const shippingAddress = validateShippingAddress(request.data?.shippingAddress);

  const orderRef = db.collection('orders').doc();

  const result = await db.runTransaction(async (tx) => {
    const productRefs = itemsInput.map((item) =>
      db.collection('products').doc(item.productId)
    );
    const productSnaps = await tx.getAll(...productRefs);

    const verifiedItems: VerifiedOrderItem[] = [];
    let subtotal = 0;

    for (let i = 0; i < itemsInput.length; i++) {
      const requested = itemsInput[i];
      const snap = productSnaps[i];

      if (!snap.exists) {
        throw new HttpsError(
          'not-found',
          `Product ${requested.productId} no longer exists.`
        );
      }

      const data = snap.data()!;
      if (data.active === false) {
        throw new HttpsError(
          'failed-precondition',
          `Product "${data.name}" is currently unavailable.`
        );
      }

      const currentStock = Number(data.stock ?? 0);
      if (currentStock < requested.quantity) {
        throw new HttpsError(
          'failed-precondition',
          `Insufficient stock for "${data.name}". Available: ${currentStock}.`
        );
      }

      const unitPrice = Number(data.price);
      if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
        throw new HttpsError(
          'failed-precondition',
          `Product "${data.name}" has an invalid price.`
        );
      }
      const lineTotal = roundCurrency(unitPrice * requested.quantity);
      subtotal = roundCurrency(subtotal + lineTotal);

      verifiedItems.push({
        productId: snap.id,
        name: String(data.name),
        price: unitPrice,
        imageUrl: String(data.imageUrl ?? ''),
        quantity: requested.quantity,
        lineTotal,
      });

      tx.update(snap.ref, {
        stock: FieldValue.increment(-requested.quantity),
        updatedAt: FieldValue.serverTimestamp(),
      });
    }

    const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
    const tax = roundCurrency(subtotal * TAX_RATE);
    const total = roundCurrency(subtotal + shippingFee + tax);

    tx.set(orderRef, {
      id: orderRef.id,
      userId: uid,
      userEmail: request.auth?.token.email ?? '',
      items: verifiedItems,
      shippingAddress,
      subtotal,
      shippingFee,
      tax,
      total,
      status: 'confirmed',
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    return { orderId: orderRef.id, total, status: 'confirmed' as const };
  });

  const cartSnap = await db.collection('carts').doc(uid).collection('items').get();
  if (!cartSnap.empty) {
    const batch = db.batch();
    cartSnap.docs.forEach((doc) => batch.delete(doc.ref));
    await batch.commit();
  }

  logger.info('Order created securely', { orderId: result.orderId, uid, total: result.total });
  return result;
});

export const onOrderStatusChanged = onDocumentUpdated('orders/{orderId}', async (event) => {
  const before = event.data?.before.data();
  const after = event.data?.after.data();
  if (!before || !after || before.status === after.status) return;

  logger.info('Order status updated', {
    orderId: event.params.orderId,
    userId: after.userId,
    from: before.status,
    to: after.status,
  });

  // Restore product stock once when an order transitions to cancelled
  if (after.status === 'cancelled' && Array.isArray(after.items)) {
    const validItems = after.items.filter(
      (item): item is { productId: string; quantity: number } =>
        Boolean(item?.productId) &&
        typeof item.quantity === 'number' &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0
    );
    if (validItems.length === 0) return;

    await db.runTransaction(async (tx) => {
      const refs = validItems.map((i) => db.collection('products').doc(String(i.productId)));
      const snaps = await tx.getAll(...refs);
      snaps.forEach((snap, idx) => {
        if (snap.exists) {
          tx.update(snap.ref, {
            stock: FieldValue.increment(validItems[idx].quantity),
            updatedAt: FieldValue.serverTimestamp(),
          });
        }
      });
    });
  }
});
