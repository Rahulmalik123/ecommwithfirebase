import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from '@/config/firebase';
import type { Order, OrderStatus, Product, UserProfile, UserRole } from '@/types/models';

export interface ProductFormInput {
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  imageUrl: string;
  active: boolean;
}

export async function fetchAllProductsAdmin(): Promise<Product[]> {
  const q = query(collection(db, 'products'), orderBy('name', 'asc'), limit(100));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })) as Product[];
}

export async function createProductAdmin(input: ProductFormInput): Promise<string> {
  const docRef = await addDoc(collection(db, 'products'), {
    name: input.name.trim(),
    description: input.description.trim(),
    category: input.category.trim(),
    price: Number(input.price),
    stock: Math.max(0, Math.floor(Number(input.stock))),
    imageUrl: input.imageUrl.trim(),
    active: input.active,
    rating: 5.0,
    reviewCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateProductAdmin(
  productId: string,
  input: Partial<ProductFormInput>
): Promise<void> {
  const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (input.name !== undefined) payload.name = input.name.trim();
  if (input.description !== undefined) payload.description = input.description.trim();
  if (input.category !== undefined) payload.category = input.category.trim();
  if (input.price !== undefined) payload.price = Number(input.price);
  if (input.stock !== undefined) payload.stock = Math.max(0, Math.floor(Number(input.stock)));
  if (input.imageUrl !== undefined) payload.imageUrl = input.imageUrl.trim();
  if (input.active !== undefined) payload.active = input.active;

  await updateDoc(doc(db, 'products', productId), payload);
}

export async function deleteProductAdmin(productId: string): Promise<void> {
  await deleteDoc(doc(db, 'products', productId));
}

export function subscribeAllOrdersAdmin(
  onData: (orders: Order[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, 'orders'),
    orderBy('createdAt', 'desc'),
    limit(50)
  );

  return onSnapshot(
    q,
    (snap) => {
      const orders = snap.docs.map((d) => ({ id: d.id, ...d.data() })) as Order[];
      onData(orders);
    },
    onError
  );
}

export async function updateOrderStatusAdmin(
  orderId: string,
  status: OrderStatus
): Promise<void> {
  await updateDoc(doc(db, 'orders', orderId), {
    status,
    updatedAt: serverTimestamp(),
  });
}

export async function fetchUsersAdmin(): Promise<UserProfile[]> {
  const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'), limit(50));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as UserProfile);
}

export async function setUserRoleAdmin(
  targetUid: string,
  role: UserRole
): Promise<void> {
  const callable = httpsCallable<{ targetUid: string; role: UserRole }, unknown>(
    functions,
    'setUserRole'
  );
  await callable({ targetUid, role });
}
