'use client';

import React, { useMemo } from 'react';

import { RadioCard, RadioGroup } from '@/components/shadcn-ui/radio-group';
import { cn } from '@/lib/utils';

interface RadioSelectProps {
  options?: { value: string; label: string; description?: string }[];
  selectedOption?: string;
  onChange?: (value: string) => void;
  className?: string;
  defaultValue?: string;
}

const RadioSelect: React.FC<RadioSelectProps> = ({
  options,
  selectedOption,
  onChange,
  className,
  defaultValue,
}) => {
  const renderedOptions = useMemo(() => {
    return options?.map((option) => (
      <RadioCard
        key={option.value}
        value={option.value}
        id={option.value}
        checked={selectedOption === option.value}
        title={option.label}
        description={option.description}
      />
    ));
  }, [options, selectedOption]);

  return (
    <RadioGroup
      defaultValue={defaultValue}
      onValueChange={onChange}
      className={cn('flex gap-2', className)}
    >
      {renderedOptions}
    </RadioGroup>
  );
};

export default RadioSelect;
