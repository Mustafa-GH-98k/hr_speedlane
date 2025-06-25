'use client';

import React, { useState } from 'react';
import { SelectProps } from '@radix-ui/react-select';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/shadcn-ui/select';
import { useReadOnly } from '@/contexts/read-only-context';

export interface DropdownProps extends SelectProps {
  placeholder: string;
  options: { value: string; label: string }[];
  onClear?: () => void;
  className?: string;
  label?: string;
}

const Dropdown = ({
  options,
  placeholder,
  onClear,
  value,
  className,
  label,
  ...props
}: DropdownProps) => {
  // This is needed to clear the selected value when the reset button is clicked
  // as refereced here: https://github.com/radix-ui/primitives/issues/1569#issuecomment-1434801848
  const [key, setKey] = useState<number>(+new Date());
  // TODO: Find a fix for rotating the chevron
  const [, setIsOpen] = useState(false);
  const { viewOnly } = useReadOnly();

  return (
    <Select key={key} onOpenChange={setIsOpen} {...props}>
      {label && (
        <label className='text-md font-medium text-greyscale-900'>
          {label}
        </label>
      )}
      <SelectTrigger
        className={className}
        value={value}
        disabled={viewOnly}
        onReset={() => {
          setKey(+new Date());
          onClear?.();
        }}
      >
        <div className='font-semibold text-md'>
          <SelectValue placeholder={placeholder} />
        </div>
      </SelectTrigger>
      <SelectContent>
        {options.map((option, index) => (
          <SelectItem key={index} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

Dropdown.displayName = 'Dropdown';

export default Dropdown;
