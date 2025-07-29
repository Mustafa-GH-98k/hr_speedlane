'use client';

import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

const AuthSuccess = () => {
  const router = useRouter();

  useEffect(() => {
    router.replace('/');

    //! for showcase we add a delay
    // const timer = setTimeout(() => {
    //   router.replace('/');
    // }, 500);

    // return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className='h-screen w-full flex items-center justify-center bg-background'>
      <div className='flex flex-col items-center gap-4'>
        <Loader2 className='h-6 w-6 animate-spin text-muted-foreground' />
        <p className='text-sm text-muted-foreground font-medium'>
          Successfully logged in. Redirecting...
        </p>
      </div>
    </div>
  );
};

export default AuthSuccess;
