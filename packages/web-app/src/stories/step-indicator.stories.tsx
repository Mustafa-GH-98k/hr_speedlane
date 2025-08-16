import type { Meta, StoryObj } from '@storybook/react';

import { StepIndicator } from '@/components/step-indicator';

const meta = {
  title: 'components/ui/StepIndicator',
  component: StepIndicator,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    totalSteps: {
      control: { type: 'number', min: 1, max: 10 },
      description: 'Total number of steps',
    },
    currentStep: {
      control: { type: 'number', min: 1 },
      description: 'Currently active step',
    },
  },
  args: {
    totalSteps: 4,
    currentStep: 1,
  },
} satisfies Meta<typeof StepIndicator>;

export default meta;

type Story = StoryObj<typeof StepIndicator>;

export const FirstStep: Story = {
  args: {
    totalSteps: 4,
    currentStep: 1,
  },
};

export const MiddleStep: Story = {
  args: {
    totalSteps: 4,
    currentStep: 2,
  },
};

export const LastStep: Story = {
  args: {
    totalSteps: 4,
    currentStep: 4,
  },
};

export const CustomSteps: Story = {
  args: {
    totalSteps: 6,
    currentStep: 3,
  },
};
