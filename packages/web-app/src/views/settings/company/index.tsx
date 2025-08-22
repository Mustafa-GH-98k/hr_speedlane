'use client';

import React, { useState } from 'react';
import useSWR from 'swr';

import { Button } from '@/components/shadcn-ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/shadcn-ui/tooltip';
import { Icon } from '@/components/ui/icon';
import { useAuth } from '@/contexts/auth-context';
import { industryOptions, roleOptions, sizeOptions } from '@/lib/company-data';
import { API_URL } from '@/lib/constants';
import useStore from '@/lib/store';
import { authFetcher, getLabelFromValue } from '@/lib/utils';

import { CompanyEditModal } from './company-edit-modal';

export interface CompanyData {
  id: number;
  name: string;
  industry: string;
  otherIndustry?: string;
  size: string;
  subDomain: string;
  companyOwnerFirstName: string;
  companyOwnerLastName: string;
  companyOwnerRole: string;
}

const CompanyProfilePage = () => {
  //TODO check if it's best practice to check if user is logged in here along with relying on middleware
  const { isLoggedIn } = useAuth();
  const { user } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const swrKey = isLoggedIn ? `${API_URL}/company/user` : null;
  const {
    data: response,
    error,
    isLoading,
  } = useSWR<{ data: CompanyData }>(swrKey, authFetcher, {
    dedupingInterval: 60000 * 60, // Cache data for 60 minutes
    revalidateOnFocus: false, // Disable revalidation on focus
    revalidateOnReconnect: false, // Disable revalidation on reconnect
  });

  // Determine user's permission
  const isAdmin = user?.role === 'ADMIN';

  if (isLoading) return <div className='p-8'>Loading Company Data...</div>;
  if (error)
    return <div className='p-8'>Error: Could not load company details.</div>;

  const companyData = response?.data;
  if (!isLoggedIn || !companyData) return null;

  return (
    <div className='p-8 max-w-4xl mx-auto'>
      <div className='flex justify-between items-center mb-6'>
        <h1 className='text-h3 font-bold text-foreground'>Company Profile</h1>

        {isAdmin ? (
          <Button onClick={() => setIsModalOpen(true)}>
            <Icon icon='edit' width={16} height={16} className='sm:mr-2' />
            <span className='hidden sm:inline'>Edit Details</span>
          </Button>
        ) : (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className='cursor-not-allowed'>
                  <Button disabled>
                    <Icon icon='edit' width={16} height={16} className='mr-2' />
                    Edit Details
                  </Button>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Only admins can edit company details.</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
      </div>

      <div className='bg-secondary-foreground text-secondary border border-border rounded-lg p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6'>
        <div className='flex flex-col'>
          <label className='text-sm text-muted-foreground'>Company Name</label>
          <p className='text-lg font-medium '>{companyData.name}</p>
        </div>
        <div className='flex flex-col'>
          <label className='text-sm text-muted-foreground'>Industry</label>
          <p className='text-lg font-medium '>
            {companyData.industry === 'OTHER'
              ? companyData.otherIndustry
              : getLabelFromValue(companyData.industry, industryOptions)}
          </p>
        </div>
        <div className='flex flex-col'>
          <label className='text-sm text-muted-foreground'>Company Size</label>
          <p className='text-lg font-medium '>
            {getLabelFromValue(companyData.size, sizeOptions)}
          </p>
        </div>
        <div className='flex flex-col'>
          <label className='text-sm text-muted-foreground'>Subdomain</label>
          <p className='text-lg font-medium '>{companyData.subDomain} .hr</p>
        </div>

        <div className='md:col-span-2 border-t border-border mt-4 pt-6'>
          <h3 className='text-sm text-muted-foreground mb-1'>Company Owner</h3>
          <p className='text-lg font-medium '>
            {companyData.companyOwnerFirstName}{' '}
            {companyData.companyOwnerLastName}
            <span className='text-muted-foreground font-normal'>
              {' '}
              ({getLabelFromValue(companyData.companyOwnerRole, roleOptions)})
            </span>
          </p>
        </div>
      </div>

      {isAdmin && isModalOpen && (
        <CompanyEditModal
          companyData={companyData}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
};

export default CompanyProfilePage;
