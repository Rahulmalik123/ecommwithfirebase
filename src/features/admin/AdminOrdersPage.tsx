import { useEffect, useState } from 'react';
import { Spinner } from '@/components/ui/Spinner';
import { formatCurrency, formatTimestamp } from '@/lib/format';
import type { Order, OrderStatus } from '@/types/models';
import { subscribeAllOrdersAdmin, updateOrderStatusAdmin } from './adminService';

const ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'confirmed',
  'shipped',
  'delivered',
  'cancelled',
];

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeAllOrdersAdmin(
      (list) => {
        setOrders(list);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );
    return unsubscribe;
  }, []);

  async function handleStatusChange(orderId: string, status: OrderStatus) {
    setError(null);
    try {
      await updateOrderStatusAdmin(orderId, status);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update order status.');
    }
  }

  if (loading) return <Spinner label="Loading orders..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Orders</h1>
        <p className="text-sm text-slate-500">
          Track customer orders and update fulfillment statuses in real time.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Placed</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-slate-50/60">
                <td className="px-4 py-3 font-mono text-xs text-slate-600">
                  {order.id.slice(0, 10)}...
                </td>
                <td className="px-4 py-3 text-slate-700">
                  {order.userEmail || order.shippingAddress?.fullName}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {order.items.reduce((sum, i) => sum + i.quantity, 0)} items
                </td>
                <td className="px-4 py-3 font-semibold text-slate-900">
                  {formatCurrency(order.total)}
                </td>
                <td className="px-4 py-3 text-xs text-slate-500">
                  {formatTimestamp(order.createdAt)}
                </td>
                <td className="px-4 py-3">
                  <select
                    value={order.status}
                    onChange={(e) =>
                      void handleStatusChange(order.id, e.target.value as OrderStatus)
                    }
                    aria-label={`Update status for order ${order.id}`}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                  No orders placed yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
