'use client';

import React, { useState } from 'react';
import axios from 'axios';
import { useSWRConfig } from 'swr';
import { toast } from 'sonner';

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/shadcn-ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { API_URL } from '@/lib/constants';
import { CompanyData } from '.';
import { Button } from '@/components/shadcn-ui/button';
import { GENERIC_ERROR_MESSAGE, getErrorMessage, isResponseSuccessful } from '@/lib/utils';
import { FormError } from '@/components/ui/form-error';
import { authApi } from '@/lib/api';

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

export const CompanyEditModal = ({ companyData, isOpen, onClose }: CompanyEditModalProps) => {
  const { mutate } = useSWRConfig();
  const [formData, setFormData] = useState<CompanyEditData>({
    name: companyData.name,
    industry: companyData.industry === "OTHER" ? companyData.otherIndustry || '' : companyData.industry,
    size: companyData.size,
    subDomain: companyData.subDomain,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  
  const swrKey = `${API_URL}/company/user`;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    const patchPayload = { ...formData };
    
    // Optimistically update the local cache with the new data
    await mutate(
      swrKey,
      { data: { ...companyData, ...patchPayload } },
      { revalidate: false }
    );

    try {
      // Send the PATCH request to the backend with the company ID
      const response = await authApi.patch(`${API_URL}/company/update/${companyData.id}`, patchPayload, {
        withCredentials: true,
      });

      if(isResponseSuccessful(response)) {
        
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

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Edit Company Details</AlertDialogTitle>
        </AlertDialogHeader>
        <form onSubmit={handleSave}>
          <div className='py-4 flex flex-col gap-4'>
            <Input
              label="Company Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
            <Input
              label="Industry"
              name="industry"
              value={formData.industry}
              onChange={handleChange}
              placeholder='Type "Other" to specify a different industry'
              required
            />
            <Input
              label="Company Size"
              name="size"
              value={formData.size}
              onChange={handleChange}
              required
            />
             <Input
              label="Subdomain"
              name="subDomain"
              value={formData.subDomain}
              onChange={handleChange}
              required
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={onClose}>Cancel</AlertDialogCancel>
            <Button type="submit" disabled={isSaving}>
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