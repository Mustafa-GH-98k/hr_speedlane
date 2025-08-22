'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react';
import useSWR from 'swr';

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/shadcn-ui/avatar';
import { Button } from '@/components/shadcn-ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/auth-context';
import { API_URL, navbarItems } from '@/lib/constants';
import { clearCookie } from '@/lib/cookie-utils';
import useStore from '@/lib/store';
import { authFetcher, cn, getInitials } from '@/lib/utils';

import { ThemeToggleButton } from '../theme-toggle-button';
import { Icon } from '../ui/icon';

const NavBar = () => {
  const [selected, setSelected] = useState<number>();
  const [isProfileActionsOpen, setProfileActionsOpen] =
    useState<boolean>(false);
  const [isLeftNavOpen, setLeftNavOpen] = useState<boolean>(false);
  const { isLoggedIn } = useAuth();
  const { user, setUser } = useStore();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const { clearUser } = useStore();
  const { setIsLoggedIn } = useAuth();
  const pathname = usePathname();

  //Keyboard shortcut handling
  const handleKeyDown = (event: KeyboardEvent) => {
    // Check if Command+F or Ctrl+F is pressed
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'f') {
      event.preventDefault();
      inputRef.current?.focus();
    }
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  //Data Fetching with SWR
  // Fetch current logged-in user's details using SWR, only if logged in
  // SWR will cache the data for 60 minutes and avoid refetching on focus/reconnect
  const {
    data: userDetails,
    error,
    isLoading,
  } = useSWR(isLoggedIn ? `${API_URL}/users/me` : null, authFetcher, {
    dedupingInterval: 60000 * 60, // Cache data for 60 minutes
    revalidateOnFocus: false, // Disable revalidation on focus
    revalidateOnReconnect: false, // Disable revalidation on reconnect
  });
  const { data: me } = userDetails || {}; // Extract actual user data object from fetched response (or empty object)

  // Navbar item selection
  useEffect(() => {
    const pathToIndex = (path: string) => {
      return navbarItems.findIndex((link) => link.href === path);
    };

    const currentIndex = pathToIndex(pathname);
    if (currentIndex !== -1) {
      setSelected(currentIndex);
    }
  }, [pathname]);

  // Updating user store when data changes
  useEffect(() => {
    if (me && user?.id !== me.id) {
      setUser({
        id: me.id,
        firstName: me.firstName,
        lastName: me.lastName,
        email: me.email,
        role: me.role,
        profileImage: me.profile?.profileImage,
        title: me.profile?.title,
      });
    }
  }, [me, user?.id, setUser]);

  // Handling Errors
  if (isLoading) return <div>Loading...</div>;
  if (isLoggedIn && error) {
    // Unauthorized - clear cookies, logout user, redirect to login
    if (error.status === 401) {
      clearCookie('email');
      clearCookie('loggedIn');
      setIsLoggedIn(false);
      clearUser();
      router.push('/login');
    }
    return <div>Error loading app</div>; // Show generic error for other errors
  }

  if (!isLoggedIn) {
    return null; // Render nothing if user not logged in
  }

  return (
    <header className='bg-background shadow-sm relative'>
      <div className='flex justify-end items-center py-4 px-9 lg:justify-between'>
        <Link className='mr-auto lg:hidden' href={'/'}>
          <Button
            variant={'ghost'}
            className='text-foreground p-0 mr-auto lg:hidden'
            onClick={() => {
              // alert('Left Nav clicked');
            }}
          >
            <Icon icon='exportMenu' />
          </Button>
        </Link>
        <div className='hidden items-center gap-9 lg:flex'>
          <Link
            href={'/'}
            className='flex items-center gap-8 cursor-pointer'
            onClick={() => {
              setLeftNavOpen((value) => !value);
            }}
          >
            <div className='flex items-center gap-2.5 select-none'>
              <Icon
                width={24}
                height={24}
                icon='greenLogo'
                className='text-secondary p-0'
              />
              <h3 className='text-2xl font-bold text-secondary'>HR </h3>
            </div>

            <Icon
              icon='expand'
              width={27}
              height={16}
              className={
                'text-foreground p-0 ' + `${isLeftNavOpen ? '' : 'rotate-180'}`
              }
            />
          </Link>

          <Input
            ref={inputRef}
            placeholder='Search Anything...'
            leftAddon={<Icon icon='search' height={20} width={20} />}
            rightAddon={
              <Button
                disabled
                variant={'ghost'}
                className='flex items-center px-3 py-1.5 gap-1 bg-white rounded-lg h-auto shadow-sm text-secondary text-lg font-semibold disabled:opacity-100'
              >
                <Icon icon='shortcutKey' height={12} width={12} />
                <span>F</span>
              </Button>
            }
          />
          <nav>
            <ul className='flex space-x-6'>
              {navbarItems.map(({ title, href }, id) => (
                <li key={id}>
                  <Link className='' href={href}>
                    <Button
                      variant={'link'}
                      onClick={() => setSelected(id)}
                      className={cn(
                        'flex space-x-2 items-center px-3 py-1 text-secondary text-md',
                        selected === id ? 'selected' : '',
                      )}
                    >
                      {title}
                    </Button>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className='flex gap-6 text-foreground'>
          <ThemeToggleButton />
          <Button
            variant={'ghost'}
            className='[&_svg]:size-6 h-auto p-1 self-center'
            onClick={() => alert('Messages clicked')}
          >
            <Icon icon='message' />
          </Button>
          <Button
            variant={'ghost'}
            className='[&_svg]:size-6 h-auto p-1 self-center'
            onClick={() => alert('Mail clicked')}
          >
            <Icon icon='mail' />
          </Button>
          <Link className='' href={'/settings/company'}>
            <Button
              onClick={() => {
                setProfileActionsOpen((value) => !value);
                setSelected(-1);
              }}
              variant={'ghost'}
              className='flex items-center gap-2 cursor-pointer p-0 '
            >
              <Avatar className='h-8 w-8'>
                <AvatarImage
                  src='https://example.com/user-image.jpg'
                  alt='User Name'
                />
                <AvatarFallback>
                  {getInitials(me?.firstName, me?.lastName)}
                </AvatarFallback>
              </Avatar>

              <Icon
                icon='chevronDown'
                className={`${isProfileActionsOpen ? 'rotate-180' : ''}`}
              />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default NavBar;
