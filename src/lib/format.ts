import type { Timestamp } from 'firebase/firestore';

export const TAX_RATE = 0.08;
export const FREE_SHIPPING_THRESHOLD = 100;
export const FLAT_SHIPPING_FEE = 9.99;

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

export function formatTimestamp(ts?: Timestamp): string {
  if (!ts) return 'Just now';
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(ts.toDate());
}

export function roundCurrency(amount: number): number {
  return Math.round(amount * 100) / 100;
}
