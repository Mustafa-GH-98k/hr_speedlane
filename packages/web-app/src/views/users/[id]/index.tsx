'use client';

import { useParams, useRouter } from 'next/navigation';
import React from 'react';
import useSWR from 'swr';

import { Button } from '@/components/shadcn-ui/button';
import ContactItem from '@/components/shared/contact-item';
import TabController from '@/components/shared/tab-controller';
import UserGeneralInfo from '@/components/shared/user-general-info';
import Avatar from '@/components/ui/avatar';
import { Icon } from '@/components/ui/icon';
import { API_URL } from '@/lib/constants';
import { fetcher, getInitials } from '@/lib/utils';

type UserDetailsParams = {
  id: string;
};

const UserDetails = () => {
  const router = useRouter();
  const params = useParams<UserDetailsParams>();
  const {
    data: userData,
    error,
    isLoading,
  } = useSWR(`${API_URL}/users/${params.id}`, fetcher);
  const { data: user } = userData || {};

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error fetching user</div>;

  return (
    <div className='px-6 bg-greyscale-50'>
      <div className='flex items-center gap-4 py-8'>
        <Icon
          icon='chevronLeft'
          width={24}
          height={24}
          className='cursor-pointer'
          onClick={() => router.back()}
        />
        <h4 className='text-2xl font-bold'>Detail Employee</h4>
      </div>
      <div className='flex flex-col lg:flex-row gap-6'>
        <div className='flex flex-col px-6 bg-white rounded-2xl min-w-[18.75rem] lg:self-start'>
          <div className='flex flex-col items-center gap-6 py-6 border-b border-greyscale-200'>
            <Avatar
              className='h-[6.25rem] w-[6.25rem]'
              src='https://example.com/user-image.jpg'
              alt={`${user?.firstName} ${user.lastName}`}
              fallback={getInitials(user?.firstName, user?.lastName)}
            />
            <div className='flex flex-col items-center'>
              <h1 className='text-h5 font-bold text-secondary'>{`${user?.firstName} ${user?.lastName}`}</h1>
              <h3 className='text-md text-gray-600'>{user?.profile?.title}</h3>
            </div>
          </div>
          <div className='flex flex-col gap-4 py-6 border-b border-greyscale-200'>
            <ContactItem icon='mail' value={user?.email} />
            <ContactItem icon='phone' value={user?.profile?.phoneNumber} />
            {/* TODO: Update to timezone value */}
            <ContactItem icon='global' value='GMT +07:00' />
          </div>
          <div className='flex flex-col gap-4 py-6'>
            <div
              className='flex items-center justify-between cursor-pointer'
              onClick={() => router.push('/departments/1')}
            >
              <div>
                <span className='text-sm text-greyscale-600'>Department</span>
                <h3 className='text-md font-semibold text-secondary'>Dev</h3>
              </div>
              <Icon
                icon='chevronLeft'
                width={16}
                height={16}
                className='rotate-180'
              />
            </div>
            <div
              className='flex items-center justify-between cursor-pointer'
              onClick={() => router.push('/office/1')}
            >
              <div>
                <span className='text-sm text-greyscale-600'>Office</span>
                <h3 className='text-md font-semibold text-secondary'>BDD</h3>
              </div>
              <Icon
                icon='chevronLeft'
                width={16}
                height={16}
                className='rotate-180'
              />
            </div>
            {user?.reportsToId && (
              <div
                className='flex items-center justify-between cursor-pointer'
                onClick={() => router.push(`/users/${user?.reportsToId}`)}
              >
                <div>
                  <span className='text-sm text-greyscale-600'>
                    Line Manager
                  </span>
                  <div className='flex items-center gap-2'>
                    <Avatar
                      src='https://example.com/user-image.jpg'
                      alt={`user-reports-to-id-${user?.reportsToId}`}
                    />
                    <h3 className='text-md font-semibold text-secondary'>{`${user.reportsToId}`}</h3>
                  </div>
                </div>
                <Icon
                  icon='chevronLeft'
                  width={16}
                  height={16}
                  className='rotate-180'
                />
              </div>
            )}
            <Button
              className='mt-8 text-lg leading-lg py-5 font-bold'
              type='submit'
              variant='secondary'
              size='lg'
            >
              Action{' '}
              <Icon
                icon='chevronLeft'
                width={16}
                height={16}
                className='-rotate-90'
              />
            </Button>
          </div>
        </div>
        <div className='flex flex-1 bg-white rounded-2xl p-6'>
          <TabController
            tabs={[
              {
                key: 'general',
                label: 'General',
                content: <UserGeneralInfo user={user} />,
              },
              {
                key: 'job',
                label: 'Job',
                content: <div>Job</div>,
              },
              {
                key: 'payroll',
                label: 'Payroll',
                content: <div>Payroll</div>,
              },
              {
                key: 'documents',
                label: 'Documents',
                content: <div>Documents</div>,
              },
              {
                key: 'setting',
                label: 'Setting',
                content: <div>Setting</div>,
              },
            ]}
          />
        </div>
      </div>
    </div>
  );
};

export default UserDetails;
