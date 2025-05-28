'use client';

import axios from 'axios';
import { useParams, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';

import { useAuth } from '@/contexts/auth-context';
import { API_URL } from '@/lib/constants';
import { setCookie } from '@/lib/cookie-utils';
import { isResponseSuccessful } from '@/lib/utils';

type LoginByIdParams = {
  id: string;
};

const LoginById = () => {
  const params = useParams<LoginByIdParams>();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { setIsLoggedIn } = useAuth();

  useEffect(() => {
    const validateToken = async () => {
      try {
        const response = await axios.post(
          `${API_URL}/validate-token`,
          {
            loginToken: params.id,
          },
          {
            withCredentials: true,
          },
        );

        if (!isResponseSuccessful(response)) {
          setError('Login failed.');
          return;
        }

        setCookie('loggedIn', '1');
        setMessage("You're logged in!");
        setError(null);
        setIsLoggedIn(true);
        router.push('/');
      } catch (err) {
        setError('An unexpected error occurred.');
      }
    };

    validateToken();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  return (
    <div>
      {message ? <p>{message}</p> : <p>Validating token...</p>}
      {error && <p className='text-red-600'>{error}</p>}
    </div>
  );
};

export default LoginById;
