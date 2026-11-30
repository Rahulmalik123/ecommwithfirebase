import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  serverTimestamp,
  setDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import type { CartItem } from '@/types/models';

export function subscribeToCart(
  userId: string,
  onData: (items: CartItem[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const itemsRef = collection(db, 'carts', userId, 'items');
  return onSnapshot(
    itemsRef,
    (snapshot) => {
      const items = snapshot.docs.map((d) => d.data() as CartItem);
      onData(items);
    },
    onError
  );
}

export async function upsertCartItem(
  userId: string,
  item: Omit<CartItem, 'updatedAt'>
): Promise<void> {
  const ref = doc(db, 'carts', userId, 'items', item.productId);
  await setDoc(ref, {
    productId: item.productId,
    name: item.name,
    price: item.price,
    imageUrl: item.imageUrl,
    quantity: Math.min(99, Math.max(1, Math.floor(item.quantity))),
    updatedAt: serverTimestamp(),
  });
}

export async function removeCartItem(
  userId: string,
  productId: string
): Promise<void> {
  const ref = doc(db, 'carts', userId, 'items', productId);
  await deleteDoc(ref);
}

export async function clearUserCart(userId: string): Promise<void> {
  const itemsRef = collection(db, 'carts', userId, 'items');
  const snap = await getDocs(itemsRef);
  if (snap.empty) return;

  const batch = writeBatch(db);
  snap.docs.forEach((d) => batch.delete(d.ref));
  await batch.commit();
}
