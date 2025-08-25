'use client';

import { Loader2 } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { useSWRConfig } from 'swr';

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/shadcn-ui/alert-dialog';
import { Button } from '@/components/shadcn-ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/shadcn-ui/select';
import { FormError } from '@/components/ui/form-error';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { useSubdomainAvailability } from '@/hooks/useSubdomainAvailability';
import { authApi } from '@/lib/api';
import { industryOptions, sizeOptions } from '@/lib/company-data';
import { API_URL } from '@/lib/constants';
import {
  GENERIC_ERROR_MESSAGE,
  getErrorMessage,
  getLabelFromValue,
  isResponseSuccessful,
} from '@/lib/utils';

import { CompanyData } from '../../../views/settings/company';

interface CompanyEditData {
  name: string;
  industry: string;
  size: string;
  subDomain: string;
}

interface CompanyEditModalProps {
  companyData: CompanyData;
  isOpen: boolean;
  onClose: () => void;
}

export const CompanyEditModal = ({
  companyData,
  isOpen,
  onClose,
}: CompanyEditModalProps) => {
  const { mutate } = useSWRConfig();
  const [formData, setFormData] = useState<CompanyEditData>({
    name: companyData.name,
    industry:
      companyData.industry === 'OTHER'
        ? companyData.otherIndustry || ''
        : getLabelFromValue(companyData.industry, industryOptions),
    size: companyData.size,
    subDomain: companyData.subDomain,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const subdomainStatus = useSubdomainAvailability(
    formData.subDomain,
    companyData.subDomain,
  );

  const swrKey = `${API_URL}/company/user`;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    const patchPayload = { ...formData };

    // Optimistically update the local cache with the new data
    await mutate(
      swrKey,
      { data: { ...companyData, ...patchPayload } },
      { revalidate: false },
    );

    try {
      // Send the PATCH request to the backend with the company ID
      const response = await authApi.patch(
        `${API_URL}/company/update/${companyData.id}`,
        patchPayload,
        {
          withCredentials: true,
        },
      );

      if (isResponseSuccessful(response)) {
        toast.success('Company details updated successfully!');
        onClose();
      } else {
        setError(GENERIC_ERROR_MESSAGE);
      }
    } catch (error) {
      setError(getErrorMessage(error));
      toast.error('Failed to update details. Your changes have been reverted.');
      // If the API call fails, revert the optimistic update by re-fetching
      await mutate(swrKey);
    } finally {
      setIsSaving(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSizeChange = (value: string) => {
    setFormData((prev) => ({ ...prev, size: value }));
  };

  const renderSubdomainFeedback = () => {
    if (formData.subDomain === companyData.subDomain)
      return <Icon icon='check' height={12} width={12} />; // Show checkmark for original
    switch (subdomainStatus) {
      case 'checking':
        return <Loader2 className=' animate-spin text-muted-foreground' />;
      case 'available':
        return <Icon icon='check' height={12} width={12} />;
      case 'taken':
        return <Icon icon='alertCircle' className='h-5 w-5' />;
      default:
        return null;
    }
  };
  const isFormValid = subdomainStatus === 'available';
  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Edit Company Details</AlertDialogTitle>
        </AlertDialogHeader>
        <form onSubmit={handleSave}>
          <div className='py-4 flex flex-col gap-4'>
            <Input
              label='Company Name'
              name='name'
              value={formData.name}
              onChange={handleChange}
              required
            />
            <Input
              label='Industry'
              name='industry'
              value={formData.industry}
              onChange={handleChange}
              placeholder='Type "Other" to specify a different industry'
              required
            />

            <div className='flex flex-col gap-2.5'>
              <label className='text-md font-medium text-foreground'>
                Company Size
                <span className='text-red-500 text-md font-medium'>*</span>
              </label>
              <Select onValueChange={handleSizeChange} value={formData.size}>
                <SelectTrigger>
                  <SelectValue placeholder='Select a size' />
                </SelectTrigger>
                <SelectContent>
                  {sizeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Input
              label='Subdomain'
              name='subDomain'
              value={formData.subDomain}
              onChange={handleChange}
              required
              rightAddon={renderSubdomainFeedback()}
            />
            {subdomainStatus === 'taken' && (
              <p className='text- text-red-600 -mt-2 ml-1'>
                This subdomain is already in use.
              </p>
            )}
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={onClose}>Cancel</AlertDialogCancel>
            <Button type='submit' disabled={isSaving || !isFormValid}>
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          </AlertDialogFooter>
          {/* FIXME : error makes the form clip through on small width screens */}
          {error && (
            <div className='mt-4'>
              <FormError error={error} />
            </div>
          )}
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
};
