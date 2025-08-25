'use client';

import React, { useState } from 'react';

import { Button } from '@/components/shadcn-ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/shadcn-ui/tooltip';
import { Icon } from '@/components/ui/icon';
import { industryOptions, roleOptions, sizeOptions } from '@/lib/company-data';
import { getLabelFromValue } from '@/lib/utils';

import { CompanyEditModal } from './company-edit-modal';

// The CompanyData interface is now passed in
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
  otherCompanyOwnerRole?: string;
}

interface CompanyInfoTabProps {
  companyData: CompanyData;
  isAdmin: boolean;
}

export const CompanyInfoTabContent = ({
  companyData,
  isAdmin,
}: CompanyInfoTabProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const ownerRoleLabel = getLabelFromValue(
    companyData.companyOwnerRole,
    roleOptions,
  );

  return (
    // The component now renders a fragment, the settings parent will provide the layout
    // 'Dumb component :' the parent companny details components will provide the data and implement the logic , this will only display
    <>
      <div className='bg-secondary-foreground border rounded-lg'>
        <div className='p-6 flex justify-between items-center'>
          <div>
            <h2 className='text-xl font-semibold text-foreground'>
              Company Info
            </h2>
            <p className='text-muted-foreground mt-1'>
              View and manage your company&apos;s details.
            </p>
          </div>
          {isAdmin ? (
            <Button
              onClick={() => setIsModalOpen(true)}
              className='px-3 sm:px-4'
            >
              <Icon icon='edit' width={24} height={24} className='sm:mr-2' />
              <span className='hidden sm:inline'>Edit</span>
            </Button>
          ) : (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className='cursor-not-allowed'>
                    <Button disabled className='px-3 sm:px-4'>
                      <Icon
                        icon='edit'
                        width={16}
                        height={16}
                        className='sm:mr-2'
                      />
                      <span className='hidden sm:inline'>Edit</span>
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

        {/* The display logic remains the same */}
        <div className='border-t p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6'>
          <div className='flex flex-col'>
            <label className='text-sm text-muted-foreground'>
              Company Name
            </label>
            <p className='text-lg font-medium text-foreground'>
              {companyData.name}
            </p>
          </div>
          <div className='flex flex-col'>
            <label className='text-sm text-muted-foreground'>Industry</label>
            <p className='text-lg font-medium text-foreground'>
              {companyData.industry === 'OTHER'
                ? companyData.otherIndustry
                : getLabelFromValue(companyData.industry, industryOptions)}
            </p>
          </div>
          <div className='flex flex-col'>
            <label className='text-sm text-muted-foreground'>
              Company Size
            </label>
            <p className='text-lg font-medium text-foreground'>
              {getLabelFromValue(companyData.size, sizeOptions)}
            </p>
          </div>
          <div className='flex flex-col'>
            <label className='text-sm text-muted-foreground'>Subdomain</label>
            <p className='text-lg text-primary font-medium cursor-pointer underline '>
              {companyData.subDomain}.hrline.com
            </p>
          </div>
          <div className='md:col-span-2 border-t mt-4 pt-6'>
            <h3 className='text-sm text-muted-foreground mb-1'>
              Company Owner
            </h3>
            <p className='text-lg font-medium text-foreground'>
              {companyData.companyOwnerFirstName}{' '}
              {companyData.companyOwnerLastName}
              <span className='text-muted-foreground font-normal'>
                {' '}
                (
                {companyData.companyOwnerRole === 'OTHER'
                  ? companyData.otherCompanyOwnerRole || 'Company Owner Role'
                  : ownerRoleLabel}
                )
              </span>
            </p>
          </div>
        </div>
      </div>

      {isAdmin && isModalOpen && (
        <CompanyEditModal
          companyData={companyData}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </>
  );
};
