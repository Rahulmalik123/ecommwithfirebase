import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  ArrowLeft,
  Flame,
  LayoutDashboard,
  LogOut,
  Package,
  ShoppingBag,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/features/auth/AuthContext';

const navItems = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package, end: false },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag, end: false },
  { to: '/admin/users', label: 'Customers', icon: Users, end: false },
];

export function AdminLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Sidebar */}
      <aside className="hidden w-64 flex-col border-r border-slate-200 bg-slate-900 text-slate-200 md:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-800 px-5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Flame className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold text-white">FireStorefront</p>
            <p className="text-[11px] text-slate-400">Admin Console</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-800 p-4 space-y-3">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Storefront</span>
          </Link>

          <div className="flex items-center justify-between gap-2 px-1">
            <span className="truncate text-xs text-slate-400">
              {user?.displayName || user?.email}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => void logout()}
              className="text-slate-300 hover:bg-slate-800 hover:text-white"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col">
        {/* Mobile Top Bar */}
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <Flame className="h-5 w-5 text-indigo-600" />
            <span>Admin</span>
          </div>
          <nav className="flex items-center gap-3 text-xs font-medium">
            {navItems.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  isActive ? 'text-indigo-600' : 'text-slate-600'
                }
              >
                {label}
              </NavLink>
            ))}
            <Link to="/" className="text-slate-500 underline">
              Store
            </Link>
          </nav>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-6 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
