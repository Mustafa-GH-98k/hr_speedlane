import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import RadioSelect from '@/components/ui/radio-select';
import { ChangeEvent } from 'react';
import { OnboardingFormData } from '..';
import { industryOptions } from '../constants';

interface Step2Props {
    formData: OnboardingFormData;
  handleChange: (e: ChangeEvent<HTMLInputElement>) => void;
  handleRadioChange: (name: keyof OnboardingFormData) => (value: string) => void;
}
export default function Step2({ formData, handleChange, handleRadioChange } : Step2Props) {
  return (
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
  );
}
