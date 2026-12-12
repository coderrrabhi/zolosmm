import { ReactNode, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, ShieldAlert } from 'lucide-react';

interface AdminGuardProps {
  children: ReactNode;
}

/**
 * Server-verified admin guard.
 * Does NOT trust client-side role — re-checks from DB every time.
 */
export function AdminGuard({ children }: AdminGuardProps) {
  const { user, isLoading } = useAuth();
  const [verified, setVerified] = useState<boolean | null>(null);

  useEffect(() => {
    if (!user) {
      setVerified(false);
      return;
    }

    let cancelled = false;

    const verify = async () => {
      try {
        // Direct DB check — not from cached state
        const { data, error } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id)
          .eq('role', 'admin')
          .maybeSingle();

        if (!cancelled) {
          setVerified(!error && !!data);
        }
      } catch {
        if (!cancelled) setVerified(false);
      }
    };

    verify();
    return () => { cancelled = true; };
  }, [user?.id]);

  if (isLoading || verified === null) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'radial-gradient(60rem 30rem at 50% -12rem, rgba(166,255,0,.14), transparent 65%), linear-gradient(180deg, hsl(var(--background)) 0%, hsl(var(--muted)) 100%)' }}>
        <Loader2 className="w-8 h-8 animate-spin text-green-500" />
      </div>
    );
  }

  if (!user) return <Navigate to="/?mode=signin#auth" replace />;

  if (!verified) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'radial-gradient(60rem 30rem at 50% -12rem, rgba(166,255,0,.14), transparent 65%), linear-gradient(180deg, hsl(var(--background)) 0%, hsl(var(--muted)) 100%)' }}>
        <div className="text-center p-8 bg-card/95 border border-border rounded-2xl shadow-lg max-w-md">
          <ShieldAlert className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-foreground mb-2">Access Denied</h2>
          <p className="text-muted-foreground">You don't have admin privileges.</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
