import { Navigate } from 'react-router-dom';
import { ReactNode, useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { supabase, ADMIN_PATH } from '@/lib/supabase';
import {
  clearAdminEmailTrust,
  clearAdminPinSession,
  getAdminEmailTrust,
  isAdminPinVerifiedInSession,
} from '@/lib/adminSession';
import { logActivity } from '@/lib/logger';
import { AdminPageSkeleton } from '@/components/skeletons/PageSkeletons';

interface AdminGuardProps {
  children: ReactNode;
}

export default function AdminGuard({ children }: AdminGuardProps) {
  const [authState, setAuthState] = useState<
    'loading' | 'allowed' | 'need-pin' | 'need-email'
  >('loading');

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        clearAdminEmailTrust();
        clearAdminPinSession();
        setAuthState('need-email');
        return;
      }

      const trust = getAdminEmailTrust();
      if (!trust.valid) {
        try {
          await supabase.auth.signOut();
        } catch {
          // Ignore sign-out errors during expired trust cleanup
        }
        clearAdminEmailTrust();
        clearAdminPinSession();
        setAuthState('need-email');
        return;
      }

      localStorage.setItem('admin_authenticated', 'true');
      localStorage.setItem('admin_email', session.user.email || trust.email || '');

      if (!isAdminPinVerifiedInSession()) {
        setAuthState('need-pin');
        return;
      }

      setAuthState('allowed');
    };

    void checkAuth();

    // Listen to changes (e.g., user gets logged out in another tab)
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        clearAdminEmailTrust();
        clearAdminPinSession();
        setAuthState('need-email');
        return;
      }
      const trust = getAdminEmailTrust();
      if (!trust.valid) {
        setAuthState('need-email');
      } else if (!isAdminPinVerifiedInSession()) {
        setAuthState('need-pin');
      } else {
        setAuthState('allowed');
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  if (authState === 'loading') {
    return (
      <>
        <Helmet>
          <title>Rakha | Admin</title>
        </Helmet>
        <AdminPageSkeleton />
      </>
    );
  }

  if (authState === 'need-email') {
    logActivity({
      category: 'SECURITY',
      level: 'WARNING',
      action: 'Akses Terlarang: Admin Ditolak (Unauthorized)',
      details: 'Pengunjung tanpa sesi aktif/trust valid mencoba mengakses halaman admin terproteksi',
      page_url: window.location.pathname,
    });
    return <Navigate to={`/${ADMIN_PATH}`} replace />;
  }

  if (authState === 'need-pin') {
    return <Navigate to={`/${ADMIN_PATH}`} replace />;
  }

  return <>{children}</>;
}

