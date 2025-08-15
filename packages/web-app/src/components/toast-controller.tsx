'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { toast } from 'sonner';

// NOTE: can't be refactored into a custom hook and used directly in the layout (a server component) and will need a new client component just to be used in the pages , will be kept a component

// TODO decide if we make :
// 1- Toast pathname aware , doesnt work for specific pages (login , register) - or -
// 2- Toast page aware , allows specific messages on specific pages (onboarding only messages , login only messages ...)

interface ToastDetail {
    type: 'success' | 'error';
    message: string;
    allowedPaths: RegExp[];
  }
  

// Possible toast messages list <trigger , options>
const toastMessages: Record<string, ToastDetail> = {
    onboarding_success: {
        type: 'success',
        message: "You've onboarded successfully!",
        allowedPaths: [
            /^\/$/, 
        ],
      },
      login_success: {
        type: 'success',
        message: 'Welcome back!',
        allowedPaths: [
           /^\/$/ 
        ],
      },
      session_expired: {
        type: 'error',
        message: 'Your session has expired. Please log in again.',
        allowedPaths: [
            /^\/login$/
        ],
      },
};

export const ToastController = ()=> {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  useEffect(() => {
    const toastKey = searchParams.get('toast');
    const toastInfo = toastKey ? toastMessages[toastKey] : undefined;

    if (toastInfo) {

      const isPathAllowed = toastInfo.allowedPaths.some((regex) =>
        regex.test(pathname),
      );

      if (isPathAllowed) {
      const { type, message } = toastInfo;
      toast[type](message);

      // Clean the URL to prevent the toast from re-appearing on refresh
      window.history.replaceState(null, '', pathname);
    }
}
  }, [searchParams , pathname]);

  return null; // renders nothing
}