import React, { forwardRef, InputHTMLAttributes } from 'react';
import { Icon } from '@/components/ui/icon';

export interface FormErrorProps extends InputHTMLAttributes<HTMLInputElement> {
  error: string | string[] | null | undefined;
}

export const FormError = forwardRef<HTMLInputElement, FormErrorProps>(
(
    {
        error
    },
    ref ,

) => {
    console.log(error)
    return (
        <div className='flex items-start gap-2 text-sm text-red-600'>
            <Icon icon='alertCircle' width={18} height={18} />
            <div className='text-sm font-regular'>
                {Array.isArray(error) ? (
                    <ul className='list-disc list-inside'>
                        {error.map((msg, i) => (
                            <li key={i}>{msg}</li>
                        ))}
                    </ul>
                ) : (
                    <span>{error}</span>
                )}
            </div>
        </div>
    )
}
)
