import { StepIndicator } from '../../../components/step-indicator';

interface OnboardingStepLayoutProps {
  step: number;
  title: string;
  description: string;
  domainName?: string;
  children: React.ReactNode;
}

export const OnboardingStepLayout = ({
  step,
  title,
  description,
  domainName,
  children,
}: OnboardingStepLayoutProps) => {
  return (
    <div className='grid lg:grid-cols-2 min-h-screen w-full b text-foreground'>
      {/* Left Column (Info) */}
      <div className='hidden bg-greyscale-900 lg:flex flex-col justify-center p-8 lg:p-16 xl:p-24'>
        <div className='max-w-md'>
          <StepIndicator totalSteps={4} currentStep={step} />
          <p className='mt-4 text-md font-medium text-muted-foreground'>
            STEP {step} OF 4
          </p>
          <h1 className='mt-4 text-h2 font-bold leading-h2 text-pure-white'>
            {title}
          </h1>
          <p className='mt-6 text-lg text-muted-foreground'>{description}</p>
        </div>
      </div>

      {/* Right Column (Form) */}
      <div className='w-full flex flex-col justify-center  p-8 lg:p-16 xl:p-24 rounded-t-3xl lg:rounded-none'>
        {/* Mobile Header */}
        <div className='lg:hidden mb-8  w-full max-w-lg mx-auto'>
          <StepIndicator totalSteps={4} currentStep={step} />
          <p className='mt-4 text-md font-medium text-muted-foreground'>
            STEP {step} OF 4
          </p>
        </div>

        {step > 1 && domainName && (
          <div className='mb-8 w-full max-w-lg mx-auto'>
            <label className='text-sm text-muted-foreground'>
              Your Domain Name
            </label>
            {/* //TODO decide which is the better styling option 
               bg-greyscale-900 text-pure-white (inclined to this)
               OR
               bg-secondary text-secondary-foreground
               */}
            <div className='mt-2 w-full rounded-lg border border-greyscale-700 bg-secondary text-secondary-foreground px-4 py-3'>
              <p className='text-lg font-medium '>{domainName}</p>
            </div>
          </div>
        )}

        <div className='w-full max-w-lg mx-auto'>{children}</div>
      </div>
    </div>
  );
};
