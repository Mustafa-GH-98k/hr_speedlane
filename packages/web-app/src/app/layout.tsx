import { Manrope } from 'next/font/google';
import { Suspense } from 'react';

import AuthEventListener from '@/components/global/auth-event-listener';
import { Toaster } from '@/components/shadcn-ui/sonner';
import { ToastController } from '@/components/toast-controller';
import { AuthProvider } from '@/contexts/auth-context';
import { ThemeProvider } from '@/contexts/theme-context';
import { cn } from '@/lib/utils';

import '@/styles/globals.scss';

const manrope = Manrope({
  weight: ['200', '300', '400', '500', '600', '700', '800'],
  subsets: ['latin'],
  variable: '--font-manrope',
});

type RootLayoutPropTypes = {
  children: React.ReactNode;
};

const RootLayout = ({ children }: Readonly<RootLayoutPropTypes>) => {
  return (
    <html lang='en'>
      <body
        className={cn(
          'min-h-screen bg-background antialiased',
          manrope.className,
        )}
        // TODO implement dark mode toggle button
      >
        <AuthProvider>
          <AuthEventListener />
          <ThemeProvider>{children}</ThemeProvider>
        </AuthProvider>
        <Toaster />
        <Suspense fallback={null}>
          <ToastController />
        </Suspense>
      </body>
    </html>
  );
};

export default RootLayout;
