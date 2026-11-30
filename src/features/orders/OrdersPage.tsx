import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Spinner } from '@/components/ui/Spinner';
import { useAuth } from '@/features/auth/AuthContext';
import { formatCurrency, formatTimestamp } from '@/lib/format';
import type { Order, OrderStatus } from '@/types/models';
import { subscribeToUserOrders } from './orderService';

const statusTone: Record<OrderStatus, 'neutral' | 'indigo' | 'emerald' | 'amber' | 'rose'> = {
  pending: 'amber',
  confirmed: 'indigo',
  shipped: 'indigo',
  delivered: 'emerald',
  cancelled: 'rose',
};

export function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const unsubscribe = subscribeToUserOrders(
      user.uid,
      (list) => {
        setOrders(list);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsubscribe;
  }, [user]);

  if (loading) return <Spinner label="Loading your orders..." />;

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={<Package className="h-6 w-6" />}
        title="No orders yet"
        description="Once you place an order, you can track its status and details here."
        action={
          <Link to="/">
            <Button>Start Shopping</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Your Orders</h1>

      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order.id}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs text-slate-500">Order ID: {order.id}</p>
                <p className="text-xs text-slate-400">
                  Placed {formatTimestamp(order.createdAt)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge tone={statusTone[order.status] ?? 'neutral'}>
                  {order.status.toUpperCase()}
                </Badge>
                <span className="text-base font-bold text-slate-900">
                  {formatCurrency(order.total)}
                </span>
              </div>
            </div>

            <ul className="divide-y divide-slate-100 py-3">
              {order.items.map((item) => (
                <li
                  key={item.productId}
                  className="flex items-center justify-between py-2 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-12 w-12 rounded-lg bg-slate-100 object-cover"
                    />
                    <div>
                      <p className="font-medium text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-500">
                        {formatCurrency(item.price)} × {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-medium text-slate-900">
                    {formatCurrency(item.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
