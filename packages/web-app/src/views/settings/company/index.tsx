
'use client';

import React from 'react';
import useSWR from 'swr';

import { useAuth } from '@/contexts/auth-context';
import useStore from '@/lib/store';
import { API_URL } from '@/lib/constants';
import { authFetcher } from '@/lib/utils';
import { CompanyInfoTabContent } from '../../../components/settings/company/company-info-tab';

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

const CompanyInfoPage = () => {
  //TODO check if it's best practice to check if user is logged in here along with relying on middleware
  const { isLoggedIn } = useAuth();
  const { user } = useStore();
  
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

  const isAdmin = user?.role === 'ADMIN';

  if (isLoading) return <div className='p-8'>Loading Company Data...</div>;
  if (error)
    return <div className='p-8'>Error: Could not load company details.</div>;

  const companyData = response?.data;
  if (!isLoggedIn || !companyData) return null;

  // This page now only renders the content component, passing the data down
  return <CompanyInfoTabContent companyData={companyData} isAdmin={isAdmin} />;
};

export default CompanyInfoPage;
