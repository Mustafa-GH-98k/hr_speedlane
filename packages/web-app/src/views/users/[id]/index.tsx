'use client';

import { useParams } from 'next/navigation';
import React from 'react';
import useSWR from 'swr';

import { API_URL } from '@/lib/constants';
import { authFetcher } from '@/lib/utils';

type UserDetailsParams = {
  id: string;
};

const UserDetails = () => {
  const params = useParams<UserDetailsParams>();
  const {
    data: userData,
    error,
    isLoading,
  } = useSWR(`${API_URL}/users/${params.id}`, authFetcher);
  const { data: user } = userData || {};

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error fetching user</div>;

  return (
    <div className='px-6 bg-greyscale-50'>
      <h1 className='text-h5 font-bold text-secondary'>{`${user?.firstName} ${user?.lastName}`}</h1>
    </div>
  );
};

export default UserDetails;
