import { ChangeEvent, ReactNode } from 'react';

import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import RadioSelect from '@/components/ui/radio-select';
import { SubdomainStatus } from '@/hooks/useSubdomainAvailability';
import { sizeOptions } from '@/lib/company-data';
import { OnboardingFormData } from '@/views/onboarding';

interface Step1Props {
  formData: OnboardingFormData;
  handleChange: (e: ChangeEvent<HTMLInputElement>) => void;
  handleRadioChange: (
    name: keyof OnboardingFormData,
  ) => (value: string) => void;
  subdomainStatus: SubdomainStatus;
  subdomainFeedbackIcon: ReactNode;
}
export default function Step1({
  formData,
  handleChange,
  handleRadioChange,
  subdomainStatus,
  subdomainFeedbackIcon,
}: Step1Props) {
  return (
    <div className='flex flex-col gap-6'>
      <h2 className='text-h5 font-bold leading-h5'>
        Type the name of your company
      </h2>
      <Input
        label='Company Name'
        name='companyName'
        value={formData.companyName}
        onChange={handleChange}
        required
      />

      <div className='flex items-end gap-2'>
        <Input
          className='flex-1'
          label='Company Domain Name'
          name='subdomain'
          value={formData.subdomain}
          onChange={handleChange}
          required
          rightAddon={subdomainFeedbackIcon}
        />
        <div className='px-4 py-2.5 h-[50px] border border-greyscale-700 rounded-lg bg-secondary-foreground'>
          <span className='text-md font-medium text-primary'>.hrline.com</span>
        </div>
      </div>
      {subdomainStatus === 'taken' && (
        <p className='text-sm text-red-600 -mt-2 ml-1'>
          This subdomain is already in use.
        </p>
      )}

      <div className='flex items-center gap-2 mt-2 text-sm text-muted-foreground'>
        <Icon icon='infoCircle' width={16} height={16} />
        <span>
          We will create a unique URL for you to login to your dashboard
        </span>
      </div>

      <div className='flex flex-col gap-6 mt-3'>
        <h2 className='text-h5 font-bold leading-h5'>
          What is the size of your company
        </h2>
        <RadioSelect
          options={sizeOptions}
          selectedOption={formData.size}
          onChange={handleRadioChange('size')}
          className='flex-wrap [&>*]:w-auto [&>*]:shrink-0'
        />
      </div>
    </div>
  );
}
