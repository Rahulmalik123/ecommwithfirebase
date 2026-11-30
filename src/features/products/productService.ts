import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  startAfter,
  where,
  type QueryConstraint,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import type { Product } from '@/types/models';

export type ProductSortOption = 'name-asc' | 'price-asc' | 'price-desc' | 'rating-desc';

export const PRODUCTS_PAGE_SIZE = 9;

export interface ProductsPageResult {
  items: Product[];
  lastDoc: QueryDocumentSnapshot | null;
  hasMore: boolean;
}

function getOrderConstraint(sortBy: ProductSortOption): QueryConstraint {
  switch (sortBy) {
    case 'price-asc':
      return orderBy('price', 'asc');
    case 'price-desc':
      return orderBy('price', 'desc');
    case 'rating-desc':
      return orderBy('rating', 'desc');
    default:
      return orderBy('name', 'asc');
  }
}

export async function fetchProductsPage({
  pageSize = PRODUCTS_PAGE_SIZE,
  cursor = null,
  category = 'All',
  sortBy = 'name-asc',
}: {
  pageSize?: number;
  cursor?: QueryDocumentSnapshot | null;
  category?: string;
  sortBy?: ProductSortOption;
}): Promise<ProductsPageResult> {
  const constraints: QueryConstraint[] = [where('active', '==', true)];

  if (category !== 'All') {
    constraints.push(where('category', '==', category));
  }

  constraints.push(getOrderConstraint(sortBy));

  if (cursor) {
    constraints.push(startAfter(cursor));
  }

  // Fetch +1 to detect if a next page exists
  constraints.push(limit(pageSize + 1));

  const q = query(collection(db, 'products'), ...constraints);
  const snapshot = await getDocs(q);

  const hasMore = snapshot.docs.length > pageSize;
  const pageDocs = hasMore ? snapshot.docs.slice(0, pageSize) : snapshot.docs;
  const items = pageDocs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data(),
  })) as Product[];

  return {
    items,
    lastDoc: pageDocs.length > 0 ? pageDocs[pageDocs.length - 1] : null,
    hasMore,
  };
}

export async function getProductById(productId: string): Promise<Product | null> {
  const snap = await getDoc(doc(db, 'products', productId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Product;
}
