import { ChangeEvent } from 'react';

import { Input } from '@/components/ui/input';
import RadioSelect from '@/components/ui/radio-select';
import { OnboardingFormData } from '@/views/onboarding';
import { roleOptions } from '@/views/onboarding/constants';



interface Step3Props {
  formData: OnboardingFormData;
  handleChange: (e: ChangeEvent<HTMLInputElement>) => void;
  handleRadioChange: (
    name: keyof OnboardingFormData,
  ) => (value: string) => void;
}
export default function Step3({
  formData,
  handleChange,
  handleRadioChange,
}: Step3Props) {
  return (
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
  );
}
