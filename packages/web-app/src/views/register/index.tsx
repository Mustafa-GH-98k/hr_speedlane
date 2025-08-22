'use client';

import { Loader2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';

import LoginImage from '@/assets/images/login-image.png';
import { Button } from '@/components/shadcn-ui/button';
import { ThemeToggleButton } from '@/components/theme-toggle-button';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/auth-context';
import { useEmailAvailability } from '@/hooks/useEmailAvailability';
import { usePasswordValidation } from '@/hooks/usePasswordValidation';
import { authApi } from '@/lib/api';
import { API_URL } from '@/lib/constants';
import { setCookie } from '@/lib/cookie-utils';
import {
  GENERIC_ERROR_MESSAGE,
  getErrorMessage,
  isResponseSuccessful,
} from '@/lib/utils';

const Register = () => {
  const router = useRouter();
  const { setIsLoggedIn } = useAuth();

  const { passwordErrors, validatePassword, isPasswordValid } =
    usePasswordValidation();
  const [registerAttempted, setRegisterAttempted] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  const [message, setMessage] = useState('');
  const [apiError, setApiError] = useState<string | null>(null);

  const emailStatus = useEmailAvailability(email);

  // const [isEmailValid, setIsEmailValid] = useState(true);

  // useEffect(() => {
  //   if (isValidEmail(email)) {
  //     setIsEmailValid(false);
  //   } else {
  //     setIsEmailValid(true);
  //   }
  // }, [email]);

  useEffect(() => {
    //TODO check if it's best practice / ux / performance to dynamically update password errors in useEffect instead of on every register attempt
    if (registerAttempted) {
      validatePassword(password);
    }
  }, [password, registerAttempted, validatePassword]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!registerAttempted) {
      setRegisterAttempted(true);
    }

    const isValid = validatePassword(password);
    if (!isValid) return;

    try {
      const response = await authApi.post(
        `${API_URL}/register`,
        {
          email,
          password,
          firstName,
          lastName,
        },
        {
          withCredentials: true,
        },
      );

      if (isResponseSuccessful(response)) {
        setCookie('loggedIn', '1');
        setMessage("You've registered successfully!");
        setApiError(null);
        setIsLoggedIn(true);
        router.push('/onboarding');
      } else {
        setApiError(GENERIC_ERROR_MESSAGE);
      }
    } catch (error) {
      setApiError(getErrorMessage(error));
    }
  };

  const renderEmailFeedback = () => {
    if (!email) return null; // Don't show anything for an empty field

    switch (emailStatus) {
      case 'checking':
        return <Loader2 className=' animate-spin text-muted-foreground' />;
      case 'available':
        return <Icon icon='check' height={12} width={12} />;
      case 'taken':
        return <Icon icon='alertCircle' className='h-5 w-5' />;
      case 'invalid_format':
        return <Icon icon='alertCircle' className='h-5 w-5' />;
      default:
        return null;
    }
  };

  const isFormInvalid = emailStatus !== 'available' || !isPasswordValid;

  return (
    <div className='container relative min-w-full'>
      <div className='absolute top-4 right-4 z-50'>
        <ThemeToggleButton />
      </div>
      <div className='flex flex-col lg:flex-row h-screen text-greyscale-900'>
        <div className='hidden lg:flex text-white w-1/2 flex-col'>
          <div className='relative w-full h-full'>
            <Image
              src={LoginImage}
              alt='Login Image'
              layout='fill'
              objectFit='cover'
              className='max-h-full'
            />
          </div>
          <div className='flex flex-col bg-greyscale-900 border-t-4 border-t-primary-base p-[50px] gap-6 border-[#27A376]'>
            <div className='flex gap-2.5'>
              <Icon icon='logo' width='24' height='24' />
              <span className='text-h5 font-bold leading-h5'>HR</span>
            </div>
            <span className='text-h1 font-bold leading-h1'>
              Let’s empower your employees today.
            </span>
            <p className='text-xl font-regular leading-xl'>
              We help to complete all your conveyancing needs easily
            </p>
          </div>
        </div>
        {/* scrollable content */}
        <div className='w-full lg:w-1/2 h-screen flex flex-col relative'>
          <div className='flex-1 overflow-y-auto px-4 py-8 flex justify-center'>
            {/* register from */}
            <div className='flex flex-col gap-8 w-full max-w-[480px]'>
              <div className='flex flex-col gap-8 relative lg:w-[480px]'>
                <div className='absolute hidden lg:block -top-25 -left-16  xl:-left-20'>
                  <Icon icon='ornament' width='100' height='61' />
                </div>
                <div className='flex items-center justify-center lg:hidden gap-2.5 mt-6'>
                  <Icon icon='logo' width='24' height='24' />
                  <span className='text-h5 font-bold leading-h5'>HR</span>
                </div>
                <h1 className='text-h4 text-secondary text-center font-bold leading-h4 mt-5'>
                  Register an account
                </h1>
                <form onSubmit={handleRegister} className='flex flex-col'>
                  <Input
                    id='firstName'
                    label='First name'
                    placeholder='John'
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    inputWrapperClassName='[&_input]:border [&_input]:border-transparent [&_input:focus]:border-blue-500'
                  />
                  <Input
                    id='lastName'
                    label='Last name'
                    placeholder='Doe'
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                    inputWrapperClassName='[&_input]:border [&_input]:border-transparent [&_input:focus]:border-blue-500'
                  />
                  <Input
                    id='email'
                    type='email'
                    label='Email'
                    placeholder='john.doe@example.com'
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    rightAddon={renderEmailFeedback()}
                    inputWrapperClassName='[&_input]:border [&_input]:border-transparent [&_input:focus]:border-blue-500'
                  />
                  {emailStatus === 'taken' && (
                    <p className='text-sm text-red-600 mt-1 ml-1'>
                      This email is already registered.
                    </p>
                  )}
                  {emailStatus === 'invalid_format' && email.length > 0 && (
                    <p className='text-sm text-red-600 mt-1 ml-1'>
                      Please enter a valid email address.
                    </p>
                  )}
                  <Input
                    id='password'
                    type='password'
                    label='Password'
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    error={passwordErrors || apiError || undefined}
                    inputWrapperClassName='[&_input]:border [&_input]:border-transparent [&_input:focus]:border-blue-500'
                  />
                  <Button
                    className='mt-8 text-lg leading-lg py-5 font-bold'
                    type='submit'
                    variant='secondary'
                    size='lg'
                    disabled={isFormInvalid}
                  >
                    Register
                  </Button>
                  {message && (
                    <p className='mt-4 text-md font-medium text-foreground'>
                      {message}
                    </p>
                  )}

                  {/* login link */}
                  <div className='mt-6 text-center text-sm text-muted-foreground'>
                    Already have an account?{' '}
                    <Link
                      href='/login'
                      className='font-medium text-primary hover:underline'
                    >
                      Log in
                    </Link>
                  </div>
                </form>

                <div className='flex items-center gap-4 mt-6'>
                  <hr className='flex-grow border-t border-border' />
                  <span className='text-sm text-muted-foreground'>OR</span>
                  <hr className='flex-grow border-t border-border' />
                </div>
                <div className='flex flex-col gap-3 mt-6'>
                  {/* Google Button */}
                  <Button
                    variant='secondary'
                    size='lg'
                    onClick={() =>
                      (window.location.href = `${API_URL}/auth/google`)
                    }
                  >
                    <div className='flex items-center gap-3'>
                      <Icon icon='google' width={20} height={20} />
                      <span>Continue with Google</span>
                    </div>
                  </Button>

                  {/* Auth0 Button */}
                  <Button
                    variant='secondary'
                    size='lg'
                    onClick={() =>
                      (window.location.href = `${API_URL}/auth/auth0`)
                    }
                  >
                    <div className='flex items-center gap-3'>
                      <Icon icon='auth0' width={20} height={20} />
                      <span>Continue with Auth0</span>
                    </div>
                  </Button>
                </div>
              </div>
            </div>
            {/* end register from */}
          </div>
          {/* end scrollable content */}

          <p className='flex items-center justify-center gap-2 p-4 text-center text-md text-muted-foreground w-full '>
            <span className='text-[#A0AEC0]'>
              © {new Date().getFullYear()} HR . Alrights reserved.
            </span>
            <Link
              href='/terms'
              className='underline-offset-4 hover:text-primary'
            >
              Terms & Conditions
            </Link>
            <Link
              href='/privacy'
              className='underline-offset-4 hover:text-primary'
            >
              Privacy Policy
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
