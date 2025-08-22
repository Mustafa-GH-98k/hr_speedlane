'use client';

import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';

import { OnboardingStepLayout } from '@/components/onboarding/onboarding-step-layout';
import Step1 from '@/components/onboarding/step1';
import Step2 from '@/components/onboarding/step2';
import Step3 from '@/components/onboarding/step3';
import Step4 from '@/components/onboarding/step4';
import { Button } from '@/components/shadcn-ui/button';
import { FormError } from '@/components/ui/form-error';
import { Icon } from '@/components/ui/icon';
import { useSubdomainAvailability } from '@/hooks/useSubdomainAvailability';
import { authApi } from '@/lib/api';
import {
  CompanyIndustry,
  CompanyNeed,
  CompanyRole,
  CompanySize,
} from '@/lib/company-data';
import { API_URL } from '@/lib/constants';
import {
  clearLocalStorage,
  getLocalStorage,
  setLocalStorage,
} from '@/lib/localstorage-helpers';
import {
  GENERIC_ERROR_MESSAGE,
  getErrorMessage,
  isResponseSuccessful,
} from '@/lib/utils';

import { ONBOARDING_STORAGE_KEY, stepData } from './constants';
import { cleanOnboardingPayload, validateStep } from './utils';

export interface OnboardingFormData {
  companyName: string;
  subdomain: string;
  size: CompanySize | '';
  industry: CompanyIndustry | '';
  otherIndustry: string;
  selectedNeed: CompanyNeed | '';
  companyOwnerRole: CompanyRole | '';
  companyOwnerRoleOther: string;
}

interface OnboardingSession {
  formData: OnboardingFormData;
  currentStep: number;
}

const Onboarding = () => {
  const router = useRouter();

  //NOTE: i don't think there's a need of making this a hook
  // Lazy loading
  const [formData, setFormData] = useState<OnboardingFormData>(() => {
    try {
      const savedSession = getLocalStorage(ONBOARDING_STORAGE_KEY);
      if (savedSession) {
        const parsedData: OnboardingSession = JSON.parse(savedSession);
        return (
          parsedData.formData || {
            companyName: '',
            subdomain: '',
            size: '',
            industry: '',
            otherIndustry: '',
            selectedNeed: '',
            companyOwnerRole: '',
            companyOwnerRoleOther: '',
          }
        );
      }
    } catch (error) {
      console.error('Failed to parse onboarding data from localStorage', error);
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

  const [currentStep, setCurrentStep] = useState<number>(() => {
    try {
      const savedSession = getLocalStorage(ONBOARDING_STORAGE_KEY);
      if (savedSession) {
        const parsedData: OnboardingSession = JSON.parse(savedSession);

        return parsedData.currentStep || 1;
      }
    } catch (_error) {}
    // Default to step 1
    return 1;
  });

  const [isStepValid, setIsStepValid] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const subdomainStatus = useSubdomainAvailability(formData.subdomain);

  const currentStepData = stepData.find((d) => d.step === currentStep)!;

  // form validation
  useEffect(() => {
    const sessionToSave: OnboardingSession = {
      formData,
      currentStep,
    };
    setLocalStorage(ONBOARDING_STORAGE_KEY, JSON.stringify(sessionToSave));
    setIsStepValid(validateStep(formData, currentStep, subdomainStatus));
  }, [formData, currentStep, subdomainStatus]);

  const renderSubdomainFeedback = () => {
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRadioChange =
    (name: keyof OnboardingFormData) => (value: string) => {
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
    const payload = cleanOnboardingPayload(formData);

    try {
      const response = await authApi.post(`${API_URL}/onboarding`, payload, {
        withCredentials: true,
      });

      if (isResponseSuccessful(response)) {
        clearLocalStorage(ONBOARDING_STORAGE_KEY);
        setError(null);
        setMessage("You've onboarded successfully!");
        router.push('/?toast=onboarding_success');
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
    <OnboardingStepLayout
      step={currentStep}
      title={currentStepData.title}
      description={currentStepData.description}
      domainName={
        formData.subdomain ? `${formData.subdomain}.hrline.com` : undefined
      }
    >
      <form onSubmit={handleSubmit}>
        {/* Conditional Rendering of Step Content */}
        {currentStep === 1 &&
          Step1({
            formData,
            handleChange,
            handleRadioChange,
            subdomainStatus: subdomainStatus,
            subdomainFeedbackIcon: renderSubdomainFeedback(),
          })}

        {currentStep === 2 &&
          Step2({ formData, handleChange, handleRadioChange })}

        {currentStep === 3 &&
          Step3({ formData, handleChange, handleRadioChange })}

        {currentStep === 4 && Step4({ formData, handleRadioChange })}

        {/* Navigation Buttons */}
        <div className='mt-8 flex items-center gap-4'>
          {currentStep > 1 && (
            <Button
              type='button'
              variant='outline'
              size='lg'
              onClick={handleBack}
              className='w-full'
            >
              Go Back
            </Button>
          )}
          {currentStep < 4 && (
            <Button
              type='button'
              variant='secondary'
              size='lg'
              onClick={handleNext}
              disabled={!isStepValid}
              className='w-full'
            >
              Continue
            </Button>
          )}
          {currentStep === 4 && (
            <Button
              type='submit'
              variant='secondary'
              size='lg'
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
          <p className='mt-4 text-md font-medium text-foreground'>{message}</p>
        )}
      </form>
    </OnboardingStepLayout>
  );
};
export default Onboarding;
