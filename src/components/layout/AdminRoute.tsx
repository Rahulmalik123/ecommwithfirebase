import type { ReactNode } from 'react';
import { ShieldAlert } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { Spinner } from '@/components/ui/Spinner';
import { useAuth } from '@/features/auth/AuthContext';
import { GoogleSignInButton } from '@/features/auth/GoogleSignInButton';

export function AdminRoute({ children }: { children: ReactNode }) {
  const { user, profile, loading, loginWithGoogle } = useAuth();

  if (loading) return <Spinner label="Verifying admin access..." />;

  if (!user) {
    return (
      <EmptyState
        icon={<ShieldAlert className="h-6 w-6" />}
        title="Admin sign-in required"
        description="Sign in with an administrator Google account to access the Admin Panel."
        action={<GoogleSignInButton onClick={() => void loginWithGoogle()} />}
      />
    );
  }

  if (profile?.role !== 'admin') {
    return (
      <EmptyState
        icon={<ShieldAlert className="h-6 w-6 text-rose-500" />}
        title="Admin access required"
        description={`Your account (${user.email ?? user.uid}) has role "${profile?.role ?? 'customer'}". Set role to "admin" in Firestore users/${user.uid} to access this panel.`}
      />
    );
  }

  return <>{children}</>;
}
