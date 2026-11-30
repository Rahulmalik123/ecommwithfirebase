import { HttpsError } from 'firebase-functions/v2/https';

export interface OrderItemInput {
  productId: string;
  quantity: number;
}

export interface ShippingAddressInput {
  fullName: string;
  line1: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export function assertNonEmptyString(
  value: unknown,
  field: string,
  maxLen = 200
): string {
  if (typeof value !== 'string' || value.trim().length === 0 || value.trim().length > maxLen) {
    throw new HttpsError('invalid-argument', `Invalid or missing field: ${field}`);
  }
  return value.trim();
}

export function assertValidDocId(value: unknown, field: string): string {
  const id = assertNonEmptyString(value, field, 128);
  if (id === '.' || id === '..' || id.includes('/')) {
    throw new HttpsError('invalid-argument', `Invalid document ID for ${field}`);
  }
  return id;
}

export function validateShippingAddress(raw: unknown): ShippingAddressInput {
  if (!raw || typeof raw !== 'object') {
    throw new HttpsError('invalid-argument', 'Shipping address is required.');
  }
  const addr = raw as Record<string, unknown>;
  return {
    fullName: assertNonEmptyString(addr.fullName, 'shippingAddress.fullName', 100),
    line1: assertNonEmptyString(addr.line1, 'shippingAddress.line1', 200),
    city: assertNonEmptyString(addr.city, 'shippingAddress.city', 100),
    state: assertNonEmptyString(addr.state, 'shippingAddress.state', 100),
    postalCode: assertNonEmptyString(addr.postalCode, 'shippingAddress.postalCode', 20),
    country: assertNonEmptyString(addr.country, 'shippingAddress.country', 100),
  };
}

export function validateOrderItems(raw: unknown): OrderItemInput[] {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 50) {
    throw new HttpsError(
      'invalid-argument',
      'Order must contain between 1 and 50 items.'
    );
  }

  const merged = new Map<string, number>();

  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') {
      throw new HttpsError('invalid-argument', 'Invalid order item.');
    }
    const { productId, quantity } = entry as Record<string, unknown>;
    const id = assertValidDocId(productId, 'items[].productId');

    if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      throw new HttpsError(
        'invalid-argument',
        `Quantity for product ${id} must be an integer between 1 and 99.`
      );
    }

    const nextQty = (merged.get(id) ?? 0) + quantity;
    if (nextQty > 99) {
      throw new HttpsError(
        'invalid-argument',
        `Total quantity for product ${id} cannot exceed 99.`
      );
    }
    merged.set(id, nextQty);
  }

  return Array.from(merged.entries()).map(([productId, quantity]) => ({
    productId,
    quantity,
  }));
}
