import React, { useState } from 'react';

import Dropdown from '@/components/ui/dropdown';
import { Icon } from '@/components/ui/icon';
import { Input, InputProps } from '@/components/ui/input';
import { ReadOnlyProvider } from '@/contexts/read-only-context';
import { User } from '@/views/users';

interface UserInfoInputProps extends InputProps {
  id: string;
  type: HTMLInputElement['type'];
  label: string;
  placeholder: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  error?: string;
}

const UserInfoInput = ({
  id,
  type,
  label,
  placeholder,
  value,
  onChange,
  disabled = false,
  error = undefined,
  ...props
}: UserInfoInputProps) => {
  return (
    <Input
      id={`${id}`}
      type={type}
      label={label}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      required
      disabled={disabled}
      error={error}
      className='flex-1'
      inputWrapperClassName='bg-white border-grayscale-300'
      {...props}
    />
  );
};

interface UserGeneralInfoProps {
  user: User;
}

const UserGeneralInfo = ({ user }: UserGeneralInfoProps) => {
  const [canEdit, setCanEdit] = useState(false);
  // TODO: Replace dummy data with API data
  const [formData, setFormData] = useState({
    fullName: `${user.firstName} ${user.lastName}`,
    gender: 'female',
    birthday: '1997-05-23',
    email: user.email,
    phone: '1234567890',
    nationality: 'Indonesia',
    insurance: 'AXA Insurance',
    maritalStatus: '',
    taxId: '',
    socialInsurance: '',
  });

  const handleChange = (key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <ReadOnlyProvider viewOnly={!canEdit}>
      <div className='p-6 border border-greyscale-200 rounded-2xl'>
        <div className='flex items-center justify-between border-b border-greyscale-200 pb-4'>
          <h1 className='text-h5 font-bold text-secondary'>Personal Info</h1>
          <Icon
            icon='edit'
            width={24}
            height={24}
            className='cursor-pointer'
            onClick={() => setCanEdit((value) => !value)}
          />
        </div>
        <form className='flex flex-col pt-4 gap-4'>
          <div>
            <UserInfoInput
              id='fullName'
              type='text'
              label='Full Name'
              placeholder='Pristia Candra Nelson'
              value={formData.fullName}
              onChange={({ target: { value } }) => {
                handleChange('fullName', value);
              }}
            />
          </div>
          <div className='flex flex-col gap-4 lg:flex-row'>
            <div className='flex flex-1 flex-col gap-2.5'>
              <label className='text-md font-medium'>
                Gender{' '}
                <span className='text-red-500 text-md font-medium'>*</span>
              </label>
              <Dropdown
                placeholder='Gender'
                options={[
                  { value: 'male', label: 'Male' },
                  { value: 'female', label: 'Female' },
                  { value: 'other', label: 'Other' },
                ]}
                onValueChange={(value) => {
                  handleChange('gender', value);
                }}
                value={formData.gender}
                defaultValue={formData.gender}
                className='bg-white border-greyscale-300 h-12 rounded-[10px]'
              />
            </div>
            <UserInfoInput
              id='birthday'
              type='date'
              label='Date of Birth'
              placeholder='23 May 1997'
              value={formData.birthday}
              onChange={({ target: { value } }) => {
                handleChange('birthday', value);
              }}
            />
          </div>
          <div className='flex flex-col gap-4 lg:flex-row'>
            <UserInfoInput
              id='email'
              type='email'
              label='Email Address'
              placeholder='lincoln@gmail.com'
              value={formData.email}
              onChange={({ target: { value } }) => {
                handleChange('email', value);
              }}
            />
            <UserInfoInput
              id='phone'
              type='number'
              label='Phone Number'
              placeholder='089318298493'
              value={formData.phone}
              onChange={({ target: { value } }) => {
                handleChange('phone', value);
              }}
            />
          </div>
          <div className='flex flex-col gap-4 lg:flex-row'>
            <UserInfoInput
              id='nationality'
              type='text'
              label='Nationality'
              placeholder='Nationality'
              value={formData.nationality}
              onChange={({ target: { value } }) => {
                handleChange('nationality', value);
              }}
            />
            <UserInfoInput
              id='insurance'
              type='text'
              label='Health Care'
              placeholder='Insurance'
              value={formData.insurance}
              onChange={({ target: { value } }) => {
                handleChange('insurance', value);
              }}
            />
          </div>
          <div className='flex flex-col gap-4 lg:flex-row'>
            <UserInfoInput
              id='marital_status'
              type='text'
              label='Marital Status'
              placeholder='Single'
              value={formData.maritalStatus}
              onChange={({ target: { value } }) => {
                handleChange('maritalStatus', value);
              }}
            />
            <UserInfoInput
              id='tax_id'
              type='text'
              label='Personal Tax ID'
              placeholder='tax id'
              value={formData.taxId}
              onChange={({ target: { value } }) => {
                handleChange('taxId', value);
              }}
            />
          </div>
          <div>
            <UserInfoInput
              id='social_insurance'
              type='text'
              label='Social Insurance'
              placeholder=''
              value={formData.socialInsurance}
              onChange={({ target: { value } }) => {
                handleChange('socialInsurance', value);
              }}
            />
          </div>
        </form>
      </div>
    </ReadOnlyProvider>
  );
};

export default UserGeneralInfo;
