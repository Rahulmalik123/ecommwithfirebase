import { Outlet } from 'react-router-dom';
import { useAuth } from '@/features/auth/AuthContext';
import { CartDrawer } from '@/features/cart/CartDrawer';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

export function Layout() {
  const { error, clearError } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      {error && (
        <div className="border-b border-rose-200 bg-rose-50 px-4 py-2.5 text-center text-xs text-rose-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={clearError}
            className="ml-3 font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
