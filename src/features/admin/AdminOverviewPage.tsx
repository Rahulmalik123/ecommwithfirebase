import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Box, DollarSign, ShoppingBag } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { formatCurrency, formatTimestamp } from '@/lib/format';
import type { Order, Product } from '@/types/models';
import { fetchAllProductsAdmin, subscribeAllOrdersAdmin } from './adminService';

export function AdminOverviewPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAllProductsAdmin()
      .then((prods) => setProducts(prods))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load data.'))
      .finally(() => setLoading(false));

    return subscribeAllOrdersAdmin(
      (list) => setOrders(list),
      (err) => setError(err.message)
    );
  }, []);

  const kpis = useMemo(() => {
    const revenue = orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.total, 0);
    const lowStock = products.filter((p) => p.stock <= 5).length;
    return {
      revenue,
      orderCount: orders.length,
      productCount: products.length,
      lowStock,
    };
  }, [orders, products]);

  if (loading) return <Spinner label="Loading overview..." />;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Overview</h1>
        <p className="text-sm text-slate-500">
          Storefront metrics and recent activity from Cloud Firestore.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium uppercase">Total Revenue</span>
            <DollarSign className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatCurrency(kpis.revenue)}
          </p>
        </div>

        <Link
          to="/admin/orders"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-colors hover:border-indigo-300"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium uppercase">Orders</span>
            <ShoppingBag className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{kpis.orderCount}</p>
        </Link>

        <Link
          to="/admin/products"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-colors hover:border-indigo-300"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium uppercase">Products</span>
            <Box className="h-4 w-4 text-slate-700" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{kpis.productCount}</p>
        </Link>

        <Link
          to="/admin/products"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-colors hover:border-amber-300"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium uppercase">Low Stock (&le;5)</span>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{kpis.lowStock}</p>
        </Link>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between pb-4">
          <h2 className="text-base font-semibold text-slate-900">Recent Orders</h2>
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
          >
            <span>View all</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {orders.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">No orders yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {orders.slice(0, 5).map((order) => (
              <li
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
              >
                <div>
                  <p className="font-medium text-slate-900">
                    {order.userEmail || order.shippingAddress?.fullName}
                  </p>
                  <p className="text-xs text-slate-400">
                    {formatTimestamp(order.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge tone="indigo">{order.status.toUpperCase()}</Badge>
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(order.total)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
