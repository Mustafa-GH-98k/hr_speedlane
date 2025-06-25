import React, {
  forwardRef,
  HTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  useCallback,
  useMemo,
  useState,
} from 'react';

import { Input as ShadcnInput } from '@/components/shadcn-ui/input';
import { Icon } from '@/components/ui/icon';
import { useReadOnly } from '@/contexts/read-only-context';
import { cn } from '@/lib/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  required?: boolean;
  variant?: 'default' | 'password';
  error?: string;
  leftAddon?: ReactNode;
  rightAddon?: ReactNode;
  labelClassName?: HTMLAttributes<HTMLLabelElement>['className'];
  inputWrapperClassName?: HTMLAttributes<HTMLDivElement>['className'];
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type,
      label,
      required,
      variant = 'default',
      disabled,
      error,
      leftAddon,
      rightAddon,
      labelClassName,
      inputWrapperClassName,
      ...props
    },
    ref,
  ) => {
    const { viewOnly } = useReadOnly();
    const [isPasswordVisible, setPasswordVisible] = useState(false);
    const [isActive, setIsActive] = useState(false);

    const isPassword = useMemo(
      () => type === 'password' || variant === 'password',
      [type, variant],
    );

    const togglePassword = useCallback(() => {
      setPasswordVisible((value) => !value);
    }, []);

    const inputType = useMemo(() => {
      if (isPassword) {
        return isPasswordVisible ? 'text' : 'password';
      }
      return type;
    }, [isPassword, isPasswordVisible, type]);

    return (
      <div className={cn('flex flex-col gap-2.5', className)}>
        {label && (
          <label className={cn('text-md font-medium', labelClassName)}>
            {label}{' '}
            {required && (
              <span className='text-red-500 text-md font-medium'>*</span>
            )}
          </label>
        )}
        <div
          className={cn(
            'flex items-center bg-greyscale-100 h-12 w-full rounded-[10px] px-3 focus-within:outline-none disabled:cursor-not-allowed disabled:bg-gray-200 disabled:opacity-50 box-border border border-transparent',
            inputWrapperClassName,
            isActive && 'border border-green-500',
            error && 'border border-red-600 focus-within:border-red-600',
          )}
        >
          {/* Left Addon */}
          {leftAddon && leftAddon}

          <ShadcnInput
            readOnly={viewOnly}
            type={inputType}
            disabled={disabled}
            className={
              'flex-1 bg-transparent border-none text-md font-medium focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-greyscale-500'
            }
            ref={ref}
            onFocus={() => setIsActive(true)}
            onBlur={() => setIsActive(false)}
            {...props}
          />

          {/* Right Addon */}
          {rightAddon && rightAddon}

          {/* Password Visibility Toggle */}
          {isPassword && (
            <button
              type='button'
              onClick={togglePassword}
              className='text-muted-foreground flex-shrink-0'
            >
              <Icon
                icon={isPasswordVisible ? 'eyeOff' : 'eye'}
                width={20}
                height={20}
              />
            </button>
          )}
        </div>
        {error && (
          <div className='flex items-center gap-2 text-sm text-red-600'>
            <Icon icon='alertCircle' width={18} height={18} />
            <span className='text-sm font-regular'>{error}</span>
          </div>
        )}
      </div>
    );
  },
);

Input.displayName = 'Input';

export { Input };
