'use client';

import { Circle } from 'lucide-react';
import * as React from 'react';
import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';

import { cn } from '@/lib/utils';

const RadioGroup = React.forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>
>(({ className, ...props }, ref) => {
  return (
    <RadioGroupPrimitive.Root
      className={cn('grid gap-4', className)}
      {...props}
      ref={ref}
    />
  );
});
RadioGroup.displayName = RadioGroupPrimitive.Root.displayName;

interface RadioCardProps
  extends React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item> {
  title: string;
  description?: string;
}

const RadioCard = React.forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Item>,
  RadioCardProps
>(({ className, title, description, ...props }, ref) => {
  return (
    <RadioGroupPrimitive.Item
      ref={ref}
      className={cn(
        'w-full border rounded-lg transition-colors cursor-pointer border-input',
        'data-[state=checked]:border-primary',
        className,
      )}
      {...props}
    >
      <div className='flex flex-col items-start p-4 gap-4'>
        <div className='flex w-full items-center justify-between gap-4'>
          <div className='flex flex-col'>
            <div className='font-medium text-md'>{title}</div>
            {description && (
              <div className='text-sm text-muted-foreground'>{description}</div>
            )}
          </div>

          <div className='flex self-end'>
            <div
              className={cn(
                'flex aspect-square h-5 w-5 rounded-full border border-input text-primary items-center justify-center',
                'focus:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
              )}
            >
              <RadioGroupPrimitive.Indicator className='flex items-center justify-center'>
                <Circle className='absolute h-5 w-5 stroke-primary fill-primary border-none border-primary'></Circle>
                <Circle className='absolute h-3 w-3 stroke-none fill-card shadow-sm border-none' />
              </RadioGroupPrimitive.Indicator>
            </div>
          </div>
        </div>
        {description && (
          <div className='text-sm text-muted-foreground'>{description}</div>
        )}
      </div>
    </RadioGroupPrimitive.Item>
  );
});
RadioCard.displayName = 'RadioCard';

const RadioGroupItem = React.forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item>
>(({ className, ...props }, ref) => {
  return (
    <RadioGroupPrimitive.Item
      ref={ref}
      className={cn(
        'aspect-square h-5 w-5 rounded-full border border-primary text-primary',
        'shadow focus:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    >
      <RadioGroupPrimitive.Indicator className='flex items-center justify-center'>
        <Circle className='absolute h-5 w-5 fill-primary'></Circle>
        <Circle className='absolute h-3 w-3 fill-card shadow-sm' />
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  );
});
RadioGroupItem.displayName = RadioGroupPrimitive.Item.displayName;

export { RadioGroup, RadioGroupItem, RadioCard };
