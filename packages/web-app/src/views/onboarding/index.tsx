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
import { OnboardingStepLayout } from './OnboardingStepLayout';
import { Icon } from '@/components/ui/icon';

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
  { value: CompanyNeed.ONBOARDING_NEW_EMPLOYEES, label: 'Onboarding New Employees', description: 'Streamline employee onboarding process' },
  { value: CompanyNeed.ONLINE_TIME_TRACKING, label: 'Online Time Tracking', description: 'Monitor and track employee hours' },
  { value: CompanyNeed.PAYROLL_MANAGEMENT, label: 'Payroll Management', description: 'Automate and manage payroll processes' },
  { value: CompanyNeed.PERFORMANCE_REVIEW, label: 'Performance Review', description: 'Evaluate and improve employee performance' },
  { value: CompanyNeed.REPORTING_ANALYTICS, label: 'Reporting & Analytics', description: 'Gain insights through data analysis' },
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

  const [currentStep, setCurrentStep] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [isStepValid, setIsStepValid] = useState(false);

  // form validation 
  useEffect(() => {
    setLocalStorage(ONBOARDING_STORAGE_KEY, JSON.stringify(formData));

    let isValid = false;
    const { companyName, subdomain, size, industry, selectedNeed, companyOwnerRole, otherIndustry, companyOwnerRoleOther } = formData;
    
    
    switch (currentStep) {
      case 1:
        isValid = !!formData.companyName && !!formData.subdomain && !!formData.size;
        break;
      case 2:
        const isIndustryValid = formData.industry === 'OTHER' ? !!formData.otherIndustry : !!formData.industry;
        isValid = isIndustryValid;
        break;
      case 3:
        const isRoleValid = formData.companyOwnerRole === 'OTHER' ? !!formData.companyOwnerRoleOther : !!formData.companyOwnerRole;
        isValid = isRoleValid;
        break;
      case 4:
        isValid = !!formData.selectedNeed;
        break;
      default:
        isValid = false;
    }
    setIsStepValid(isValid);
  }, [formData , currentStep]);


  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  
  const handleRadioChange = (name: keyof OnboardingFormData) => (value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleNext = () => {
    if (isStepValid && currentStep < 4) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isStepValid) return;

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


  const stepData = [
    {
      step: 1,
      title: 'We need some of your Company Information',
      description: 'This data is needed so that we can easily provide solutions according to your company’s capacity.',
    },
    {
      step: 2,
      title: 'We can now create a workspace for your team.',
      description: 'This data is needed so that we can easily provide solutions according to your company’s capacity.',
    },
    {
      step: 3,
      title: 'What is your role in your company?',
      description: 'This data is needed so that we can easily provide solutions according to your company’s capacity.',
    },
    {
      step: 4,
      title: 'What will you mainly use Grove HR for?',
      description: 'This data is needed so that we can easily provide solutions according to your company’s capacity.',
    },
  ];

  const currentStepData = stepData.find(d => d.step === currentStep)!;

  return (
    <OnboardingStepLayout
      step={currentStep}
      title={currentStepData.title}
      description={currentStepData.description}
      domainName={formData.subdomain ? `${formData.subdomain}.hrline.com` : undefined}
    >
      <form onSubmit={handleSubmit}>
        {/* Conditional Rendering of Step Content */}
        {currentStep === 1 && (
          <div className='flex flex-col gap-6'>

            <h2 className='text-h5 font-bold leading-h5'>Type the name of your company</h2>
            <Input
              label="Company Name"
              name="companyName"
              value={formData.companyName}
              onChange={handleChange}
              required
            />

            <div className='flex items-end gap-2'>
                <Input
                className='flex-1' 
                label="Company Domain Name"
                name="subdomain"
                value={formData.subdomain}
                onChange={handleChange}
                required
                />
                <div className='px-4 py-2.5 h-[50px] border border-greyscale-700 rounded-lg bg-secondary-foreground'>
                    <span className='text-md font-medium text-primary'>.hrline.com</span>
                </div>
                
            </div>
            <div className='flex items-center gap-2 mt-2 text-sm text-muted-foreground'>
        <Icon icon='infoCircle' width={16} height={16} />
        <span>We will create a unique URL for you to login to your dashboard</span>
    </div>

            <div className='flex flex-col gap-6 mt-3'>

              <h2 className='text-h5 font-bold leading-h5'>What is the size of your company</h2>
              <RadioSelect
                options={sizeOptions}
                selectedOption={formData.size}
                onChange={handleRadioChange('size')}
                className='flex-wrap [&>*]:w-auto [&>*]:shrink-0'
              />
            </div>
          </div>
        )}

        {currentStep === 2 && (
          
          <div className='flex flex-col gap-6'>
            <h2 className='text-h5 font-bold leading-h5'>What is your industry?</h2>
            <RadioSelect
              options={industryOptions}
              selectedOption={formData.industry}
              onChange={handleRadioChange('industry')}
              className='grid grid-cols-1 md:grid-cols-2 gap-4'
            />
             {formData.industry === 'OTHER' && (
                <Input
                label='Please specify your industry'
                name='otherIndustry'
                value={formData.otherIndustry}
                onChange={handleChange}
                required
                />
            )}
          </div>
        )}

        {currentStep === 3 && (
            <div className='flex flex-col gap-6'>
                <h2 className='text-h5 font-bold leading-h5'>Choose your company role</h2>
                <RadioSelect
                    options={roleOptions}
                    selectedOption={formData.companyOwnerRole}
                    onChange={handleRadioChange('companyOwnerRole')}
                    className='grid grid-cols-1 md:grid-cols-2 gap-4'
                />
                {formData.companyOwnerRole === 'OTHER' && (
                    <Input
                    label='Input Your Role'
                    name='companyOwnerRoleOther'
                    value={formData.companyOwnerRoleOther}
                    onChange={handleChange}
                    required
                    />
                )}
            </div>
        )}

        {currentStep === 4 && (
            <div className='flex flex-col gap-6'>
                <h2 className='text-h5 font-bold leading-h5'>Choose according to your needs</h2>
                <RadioSelect
                    options={needOptions}
                    selectedOption={formData.selectedNeed}
                    onChange={handleRadioChange('selectedNeed')}
                    className='flex-col'
                />
            </div>
        )}

        {/* Navigation Buttons */}
        <div className='mt-8 flex items-center gap-4'>
          {currentStep > 1 && (
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={handleBack}
              className='w-full'
            >
              Go Back
            </Button>
          )}
          {currentStep < 4 && (
            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={handleNext}
              disabled={!isStepValid}
              className='w-full'
            >
              Continue
            </Button>
          )}
          {currentStep === 4 && (
             <Button
                type="submit"
                variant="secondary"
                size="lg"
                disabled={!isStepValid || isSubmitting}
                className='w-full'
              >
                {isSubmitting ? 'Setting up...' : 'Sumbit'}
              </Button>
          )}
        </div>
        {error && (
          <div className='mt-4'>
            <FormError error={error} />
          </div>
        )}
        
        {message && (
          <p className='mt-4 text-md font-medium text-foreground'>
            {message}
          </p>
        )}
      </form>
    </OnboardingStepLayout>
  );
};
export default Onboarding;
