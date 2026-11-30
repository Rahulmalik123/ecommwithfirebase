import {
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from '@/config/firebase';
import type { Order, ShippingAddress } from '@/types/models';

export interface CreateOrderPayload {
  items: { productId: string; quantity: number }[];
  shippingAddress: ShippingAddress;
}

export interface CreateOrderResponse {
  orderId: string;
  total: number;
  status: string;
}

// Totals and stock are verified server-side by the createOrder Cloud Function.
export async function placeOrder(
  payload: CreateOrderPayload
): Promise<CreateOrderResponse> {
  const callable = httpsCallable<CreateOrderPayload, CreateOrderResponse>(
    functions,
    'createOrder'
  );
  const response = await callable(payload);
  return response.data;
}

export function subscribeToUserOrders(
  userId: string,
  onData: (orders: Order[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const ordersQuery = query(
    collection(db, 'orders'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(25)
  );

  return onSnapshot(
    ordersQuery,
    (snapshot) => {
      const orders = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      })) as Order[];
      onData(orders);
    },
    onError
  );
}
