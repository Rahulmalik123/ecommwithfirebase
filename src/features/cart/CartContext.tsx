import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useAuth } from '@/features/auth/AuthContext';
import {
  FLAT_SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
  TAX_RATE,
  roundCurrency,
} from '@/lib/format';
import type { CartItem, Product } from '@/types/models';
import {
  clearUserCart,
  removeCartItem,
  subscribeToCart,
  upsertCartItem,
} from './cartService';

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  shippingFee: number;
  tax: number;
  total: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: Product, quantity?: number) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
}

const LOCAL_CART_KEY = 'fire_storefront_guest_cart';

function readGuestCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(LOCAL_CART_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

function writeGuestCart(items: CartItem[]) {
  try {
    localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>(() => readGuestCart());
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!user) {
      setItems(readGuestCart());
      return;
    }

    // Merge guest cart into Firestore on sign-in
    const guestItems = readGuestCart();
    if (guestItems.length > 0) {
      Promise.all(guestItems.map((item) => upsertCartItem(user.uid, item)))
        .then(() => {
          localStorage.removeItem(LOCAL_CART_KEY);
        })
        .catch((err) => console.error('Failed to merge guest cart:', err));
    }

    const unsubscribe = subscribeToCart(
      user.uid,
      (firestoreItems) => setItems(firestoreItems),
      (err) => console.error('Cart subscription error:', err)
    );

    return unsubscribe;
  }, [user]);

  async function addItem(product: Product, quantity = 1) {
    const existing = items.find((i) => i.productId === product.id);
    const nextQty = Math.min(99, (existing?.quantity ?? 0) + quantity);
    const nextItem: CartItem = {
      productId: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      quantity: nextQty,
    };

    if (user) {
      await upsertCartItem(user.uid, nextItem);
    } else {
      const updated = existing
        ? items.map((i) => (i.productId === product.id ? nextItem : i))
        : [...items, nextItem];
      setItems(updated);
      writeGuestCart(updated);
    }
    setIsOpen(true);
  }

  async function updateQuantity(productId: string, quantity: number) {
    if (quantity <= 0) {
      await removeItem(productId);
      return;
    }

    const existing = items.find((i) => i.productId === productId);
    if (!existing) return;

    const clampedQty = Math.min(99, quantity);
    if (user) {
      await upsertCartItem(user.uid, { ...existing, quantity: clampedQty });
    } else {
      const updated = items.map((i) =>
        i.productId === productId ? { ...i, quantity: clampedQty } : i
      );
      setItems(updated);
      writeGuestCart(updated);
    }
  }

  async function removeItem(productId: string) {
    if (user) {
      await removeCartItem(user.uid, productId);
    } else {
      const updated = items.filter((i) => i.productId !== productId);
      setItems(updated);
      writeGuestCart(updated);
    }
  }

  async function clearCart() {
    if (user) {
      await clearUserCart(user.uid);
    } else {
      setItems([]);
      localStorage.removeItem(LOCAL_CART_KEY);
    }
  }

  const summary = useMemo(() => {
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = roundCurrency(
      items.reduce((sum, i) => sum + i.price * i.quantity, 0)
    );
    const shippingFee =
      subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
    const tax = roundCurrency(subtotal * TAX_RATE);
    const total = roundCurrency(subtotal + shippingFee + tax);
    return { itemCount, subtotal, shippingFee, tax, total };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        ...summary,
        isOpen,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
