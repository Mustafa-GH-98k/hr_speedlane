'use client';

import { Button } from '@/components/shadcn-ui/button';
import { FormError } from '@/components/ui/form-error';
import { Input } from '@/components/ui/input';
import RadioSelect from '@/components/ui/radio-select';
import { API_URL } from '@/lib/constants';
import { clearLocalStorage, getLocalStorage, setLocalStorage } from '@/lib/localstorage-helpers';
import { GENERIC_ERROR_MESSAGE, getErrorMessage, isResponseSuccessful } from '@/lib/utils';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';

enum CompanySize {
  ONE_TO_TEN = 'ONE_TO_TEN',
  ELEVEN_TO_FIFTY = 'ELEVEN_TO_FIFTY',
  FIFTY_ONE_TO_TWO_HUNDRED = 'FIFTY_ONE_TO_TWO_HUNDRED',
  TWO_HUNDRED_ONE_TO_FIVE_HUNDRED = 'TWO_HUNDRED_ONE_TO_FIVE_HUNDRED',
  FIVE_HUNDRED_PLUS = 'FIVE_HUNDRED_PLUS',
}

enum CompanyIndustry {
  CRYPTO = 'CRYPTO',
  ECOMMERCE = 'ECOMMERCE',
  SOFTWARE = 'SOFTWARE',
  OUTSOURCING = 'OUTSOURCING',
  HEALTH_TECH = 'HEALTH_TECH',
  FINTECH = 'FINTECH',
  OTHER = 'OTHER',
}

enum CompanyNeed {
  ONBOARDING_NEW_EMPLOYEES = 'ONBOARDING_NEW_EMPLOYEES',
  ONLINE_TIME_TRACKING = 'ONLINE_TIME_TRACKING',
  PAYROLL_MANAGEMENT = 'PAYROLL_MANAGEMENT',
  PERFORMANCE_REVIEW = 'PERFORMANCE_REVIEW',
  REPORTING_ANALYTICS = 'REPORTING_ANALYTICS',
}

enum CompanyRole {
  CEO_OWNER_FOUNDER = 'CEO_OWNER_FOUNDER',
  HR_MANAGER = 'HR_MANAGER',
  HR_STAFF = 'HR_STAFF',
  IT_TECH_MANAGER = 'IT_TECH_MANAGER',
  IT_TECH_STAFF = 'IT_TECH_STAFF',
  OTHER = 'OTHER',
}


// radio options

const sizeOptions = [
  { value: CompanySize.ONE_TO_TEN, label: '1-10' },
  { value: CompanySize.ELEVEN_TO_FIFTY, label: '11-50' },
  { value: CompanySize.FIFTY_ONE_TO_TWO_HUNDRED, label: '51-200' },
  { value: CompanySize.TWO_HUNDRED_ONE_TO_FIVE_HUNDRED, label: '201-500' },
  { value: CompanySize.FIVE_HUNDRED_PLUS, label: '500+' },
];

const industryOptions = [
  { value: CompanyIndustry.CRYPTO, label: 'Crypto' },
  { value: CompanyIndustry.ECOMMERCE, label: 'eCommerce' },
  { value: CompanyIndustry.SOFTWARE, label: 'Software' },
  { value: CompanyIndustry.OUTSOURCING, label: 'Outsourcing' },
  { value: CompanyIndustry.HEALTH_TECH, label: 'Health Tech' },
  { value: CompanyIndustry.FINTECH, label: 'Fintech' },
  { value: CompanyIndustry.OTHER, label: 'Other' },
];

const needOptions = [
    { value: CompanyNeed.ONBOARDING_NEW_EMPLOYEES, label: 'Onboarding New Employees' },
    { value: CompanyNeed.ONLINE_TIME_TRACKING, label: 'Online Time Tracking' },
    { value: CompanyNeed.PAYROLL_MANAGEMENT, label: 'Payroll Management' },
    { value: CompanyNeed.PERFORMANCE_REVIEW, label: 'Performance Review' },
    { value: CompanyNeed.REPORTING_ANALYTICS, label: 'Reporting & Analytics' },
];

const roleOptions = [
  { value: CompanyRole.CEO_OWNER_FOUNDER, label: 'CEO / Owner / Founder' },
  { value: CompanyRole.HR_MANAGER, label: 'HR Manager' },
  { value: CompanyRole.HR_STAFF, label: 'HR Staff' },
  { value: CompanyRole.IT_TECH_MANAGER, label: 'IT / Tech Manager' },
  { value: CompanyRole.IT_TECH_STAFF, label: 'IT / Tech Staff' },
  { value: CompanyRole.OTHER, label: 'Other' },
];

const ONBOARDING_STORAGE_KEY = 'onboardingFormData'; //local storage


interface OnboardingFormData {
  companyName: string;
  subdomain: string;
  size: CompanySize | '';
  industry: CompanyIndustry | '';
  otherIndustry: string;
  selectedNeed: CompanyNeed | '';
  companyOwnerRole: CompanyRole | '';
  companyOwnerRoleOther: string;
}
const Onboarding = () => {
  const router = useRouter();

  // Lazy loading
  const [formData, setFormData] = useState<OnboardingFormData>(() => {
    try {
      const savedData = getLocalStorage(ONBOARDING_STORAGE_KEY);
      if (savedData) {
        return JSON.parse(savedData);
      }                                                    
    } catch (error) {
      console.error("Failed to parse onboarding data from localStorage", error);
    }
    return {
        companyName: '',
        subdomain: '',
        size: '',
        industry: '',
        otherIndustry: '',
        selectedNeed: '',
        companyOwnerRole: '',
        companyOwnerRoleOther: '',
    };
  });


  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);
  const [message, setMessage] = useState('');


  // form validation 
  useEffect(() => {
    setLocalStorage(ONBOARDING_STORAGE_KEY, JSON.stringify(formData));

    const { companyName, subdomain, size, industry, selectedNeed, companyOwnerRole, otherIndustry, companyOwnerRoleOther } = formData;
    
    const isIndustryValid = industry === CompanyIndustry.OTHER ? !!otherIndustry : !!industry;
    const isRoleValid = companyOwnerRole === CompanyRole.OTHER ? !!companyOwnerRoleOther : !!companyOwnerRole;

    if (companyName && subdomain && size && selectedNeed && isIndustryValid && isRoleValid) {
      setIsFormValid(true);
    } else {
      setIsFormValid(false);
    }
  }, [formData]);


  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  
  const handleRadioChange = (name: keyof OnboardingFormData) => (value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    setIsSubmitting(true);

    //clean payload
    const payload: Partial<OnboardingFormData> = { ...formData };
    if (payload.industry !== CompanyIndustry.OTHER) {
      delete payload.otherIndustry;
    }
    if (payload.companyOwnerRole !== CompanyRole.OTHER) {
      delete payload.companyOwnerRoleOther;
    }

    try {
      const response = await axios.post(`${API_URL}/onboarding`, payload, {withCredentials: true});

      if (isResponseSuccessful(response)) {
        clearLocalStorage(ONBOARDING_STORAGE_KEY);
        setError(null);
        setMessage("You've onboarded successfully!");
        router.push('/'); //TODO add a query param toast after push

      } else {
        setError(GENERIC_ERROR_MESSAGE);
      }
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className='flex min-h-screen w-full items-center justify-center bg-background p-8'>
      <div className='w-full max-w-2xl'>
        <div className='mb-8 text-center'>
            <h1 className='text-h3 font-bold text-secondary'>Welcome! Let's get you set up.</h1>
            <p className='mt-2 text-lg text-muted-foreground'>Tell us a bit about your company.</p>
        </div>

        <form onSubmit={handleSubmit} className='flex flex-col gap-6'>
          {/* Company Name */}
          <Input
            id='companyName'
            name='companyName'
            label='Company Name'
            placeholder='Your Company Inc.'
            value={formData.companyName}
            onChange={handleChange}
            required
          />

          {/* Subdomain */}
          <Input
            id='subdomain'
            name='subdomain'
            label='Subdomain'
            placeholder='your-company'
            value={formData.subdomain}
            onChange={handleChange}
            required
            rightAddon={<span className='text-md font-medium text-muted-foreground pr-2'>.hr.app</span>}
          />

          {/* Company Size */}
          <div >
            <label className='mb-2.5 block text-md font-medium text-foreground'>
              Company Size <span className='text-red-500'>*</span>
            </label>
            <RadioSelect
              options={sizeOptions}
              selectedOption={formData.size}
              onChange={handleRadioChange('size')}
              className='flex-wrap [&>*]:w-auto [&>*]:shrink-0'
            />
          </div>
          
          {/* Industry */}
          <div>
            <label className='mb-2.5 block text-md font-medium text-foreground'>
              Industry <span className='text-red-500'>*</span>
            </label>
            <RadioSelect
              options={industryOptions}
              selectedOption={formData.industry}
              onChange={handleRadioChange('industry')}
              className='flex-wrap [&>*]:w-auto [&>*]:shrink-0'/>
          </div>

          {/* Other Industry Input */}
          {formData.industry === CompanyIndustry.OTHER && (
            <Input
              id='otherIndustry'
              name='otherIndustry'
              label='Please specify your industry'
              placeholder='e.g., Education'
              value={formData.otherIndustry}
              onChange={handleChange}
              required
            />
          )}

          {/* Main Need */}
          <div>
            <label className='mb-2.5 block text-md font-medium text-foreground'>
              What do you need help with the most? <span className='text-red-500'>*</span>
            </label>
            <RadioSelect
              options={needOptions}
              selectedOption={formData.selectedNeed}
              onChange={handleRadioChange('selectedNeed')}
              className='flex-wrap'
            />
          </div>
          
          {/* Owner Role */}
          <div>
            <label className='mb-2.5 block text-md font-medium text-foreground'>
              What is your role? <span className='text-red-500'>*</span>
            </label>
            <RadioSelect
              options={roleOptions}
              selectedOption={formData.companyOwnerRole}
              onChange={handleRadioChange('companyOwnerRole')}
              className='flex-wrap [&>*]:w-auto [&>*]:shrink-0'/>

            
          </div>

          {/* Other Role  */}
          {formData.companyOwnerRole === CompanyRole.OTHER && (
            <Input
              id='companyOwnerRoleOther'
              name='companyOwnerRoleOther'
              label='Please specify your role'
              placeholder='e.g., Project Manager'
              value={formData.companyOwnerRoleOther}
              onChange={handleChange}
              required
            />
          )}

          {/* Submission */}
          <div className='mt-4'>
            <Button
              type='submit'
              variant='secondary'
              size='lg'
              className='w-full py-5 text-lg font-bold'
              disabled={!isFormValid || isSubmitting}
            >
              {isSubmitting ? 'Setting up...' : 'Complete Setup'}
            </Button>
            {message && (
                    <p className='mt-4 text-md font-medium text-foreground'>
                      {message}
                    </p>
                  )}
            {error && <FormError error={error} />}
          </div>
        </form>
      </div>
    </div>
  );
};
export default Onboarding;
