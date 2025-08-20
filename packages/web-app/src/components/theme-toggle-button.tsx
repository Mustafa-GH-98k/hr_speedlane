'use client';

import { Moon, Sun } from 'lucide-react';

import { useTheme } from '@/contexts/theme-context';

import { Button } from './shadcn-ui/button';

export function ThemeToggleButton() {
  const { theme, setTheme } = useTheme();

  return (
    <Button
      variant={'ghost'}
      className='[&_svg]:size-6 h-auto p-1 self-center'
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
    >
      {theme === 'dark' ? <Sun /> : <Moon />}
    </Button>
  );
}
