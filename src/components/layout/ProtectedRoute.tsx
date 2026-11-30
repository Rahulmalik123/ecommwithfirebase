import type { ReactNode } from 'react';
import { Lock } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { Spinner } from '@/components/ui/Spinner';
import { useAuth } from '@/features/auth/AuthContext';
import { GoogleSignInButton } from '@/features/auth/GoogleSignInButton';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading, loginWithGoogle } = useAuth();

  if (loading) return <Spinner label="Checking authentication..." />;

  if (!user) {
    return (
      <EmptyState
        icon={<Lock className="h-6 w-6" />}
        title="Sign in required"
        description="Please sign in with your Google account to access this page."
        action={<GoogleSignInButton onClick={() => void loginWithGoogle()} />}
      />
    );
  }

  return <>{children}</>;
}
