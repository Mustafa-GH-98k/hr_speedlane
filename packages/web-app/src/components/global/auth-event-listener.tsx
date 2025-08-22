'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { useAuth } from '@/contexts/auth-context';
import { clearCookie } from '@/lib/cookie-utils';
import useStore from '@/lib/store';

const AuthEventListener = () => {
  const { setIsLoggedIn } = useAuth();
  const { clearUser } = useStore();
  const router = useRouter();

  useEffect(() => {
    const handleLogout = () => {
      console.log('Logout event received. Clearing session and redirecting...');

      // Clear Zustand store
      clearUser();

      //  Update Auth context
      setIsLoggedIn(false);

      //  Clear any auth-related cookies
      clearCookie('email');
      clearCookie('loggedIn');

      //commented these out as frontend doesnt have access to them
      // clearCookie('session');
      // clearCookie('refreshToken');

      // Redirect to the login page
      router.push('/login');
    };

    // Listen for the custom 'logout' event
    window.addEventListener('logout', handleLogout);

    // Clean up the event listener when the component unmounts
    return () => {
      window.removeEventListener('logout', handleLogout);
    };
  }, [setIsLoggedIn, clearUser, router]);

  // Render nothing
  return null;
};

export default AuthEventListener;
