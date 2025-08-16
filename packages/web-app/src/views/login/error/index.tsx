'use client';

import Link from 'next/link';

import { Button } from '@/components/shadcn-ui/button';

const LoginError = () => {
  return (
    <div className='min-h-screen flex items-center justify-center bg-background px-4'>
      <div className='max-w-md w-full text-center space-y-6'>
        <h1 className='text-2xl font-semibold text-destructive-foreground'>
          Login Error
        </h1>
        <p className='text-muted-foreground'>
          Something went wrong while trying to log you in. This could be due to
          a network issue, expired session, or provider error.
        </p>

        <div className='flex flex-col sm:flex-row justify-center gap-4'>
          <Link href='/login'>
            <Button variant='default'>Try Again</Button>
          </Link>
          <Link href='/register'>
            {/* //TODO implement register route */}
            <Button variant='secondary'>Register</Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginError;
