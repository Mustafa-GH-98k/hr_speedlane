import { ReactNode } from 'react';

import { ThemeToggleButton } from '@/components/theme-toggle-button';

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className='relative'>
      <div className='absolute top-4 right-4 z-50'>
        <ThemeToggleButton />
      </div>

      {children}
    </div>
  );
}
