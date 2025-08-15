import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import RadioSelect from '@/components/ui/radio-select';
import { ChangeEvent } from 'react';
import { OnboardingFormData } from '..';
import { needOptions } from '../constants';

interface Step4Props {
    formData: OnboardingFormData;
  handleRadioChange: (name: keyof OnboardingFormData) => (value: string) => void;
}
export default function Step4({ formData, handleRadioChange } : Step4Props) {
  return (
    <div className='flex flex-col gap-6'>
    <h2 className='text-h5 font-bold leading-h5'>Choose according to your needs</h2>
    <RadioSelect
        options={needOptions}
        selectedOption={formData.selectedNeed}
        onChange={handleRadioChange('selectedNeed')}
        className='flex-col'
    />
</div>
  );
}
