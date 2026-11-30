import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminRoute } from '@/components/layout/AdminRoute';
import { Layout } from '@/components/layout/Layout';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { Spinner } from '@/components/ui/Spinner';
import { AuthProvider } from '@/features/auth/AuthContext';
import { CartProvider } from '@/features/cart/CartContext';
import { ProductsPage } from '@/features/products/ProductsPage';

const ProductDetailPage = lazy(() =>
  import('@/features/products/ProductDetailPage').then((m) => ({
    default: m.ProductDetailPage,
  }))
);
const CheckoutPage = lazy(() =>
  import('@/features/orders/CheckoutPage').then((m) => ({
    default: m.CheckoutPage,
  }))
);
const OrdersPage = lazy(() =>
  import('@/features/orders/OrdersPage').then((m) => ({
    default: m.OrdersPage,
  }))
);

const AdminLayout = lazy(() =>
  import('@/features/admin/AdminLayout').then((m) => ({
    default: m.AdminLayout,
  }))
);
const AdminOverviewPage = lazy(() =>
  import('@/features/admin/AdminOverviewPage').then((m) => ({
    default: m.AdminOverviewPage,
  }))
);
const AdminProductsPage = lazy(() =>
  import('@/features/admin/AdminProductsPage').then((m) => ({
    default: m.AdminProductsPage,
  }))
);
const AdminOrdersPage = lazy(() =>
  import('@/features/admin/AdminOrdersPage').then((m) => ({
    default: m.AdminOrdersPage,
  }))
);
const AdminUsersPage = lazy(() =>
  import('@/features/admin/AdminUsersPage').then((m) => ({
    default: m.AdminUsersPage,
  }))
);

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Suspense fallback={<Spinner label="Loading page..." />}>
            <Routes>
              {/* Storefront Routes */}
              <Route element={<Layout />}>
                <Route path="/" element={<ProductsPage />} />
                <Route path="/products/:productId" element={<ProductDetailPage />} />
                <Route
                  path="/checkout"
                  element={
                    <ProtectedRoute>
                      <CheckoutPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/orders"
                  element={
                    <ProtectedRoute>
                      <OrdersPage />
                    </ProtectedRoute>
                  }
                />
              </Route>

              {/* Separate Admin Portal Routes */}
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminLayout />
                  </AdminRoute>
                }
              >
                <Route index element={<AdminOverviewPage />} />
                <Route path="products" element={<AdminProductsPage />} />
                <Route path="orders" element={<AdminOrdersPage />} />
                <Route path="users" element={<AdminUsersPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
export default App;
