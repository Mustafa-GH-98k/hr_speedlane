import { cn } from '@/lib/utils';

interface StepIndicatorProps {
  totalSteps: number;
  currentStep: number;
}

export const StepIndicator = ({
  totalSteps,
  currentStep,
}: StepIndicatorProps) => {
  return (
    <div className='flex items-center gap-2'>
      {Array.from({ length: totalSteps }).map((_, index) => {
        const step = index + 1;
        return (
          <div
            key={step}
            className={cn(
              'h-8 w-8 rounded-md',
              step <= currentStep ? 'bg-primary' : 'bg-greyscale-700',
            )}
          />
        );
      })}
    </div>
  );
};
