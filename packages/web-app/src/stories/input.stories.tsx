import type { Meta, StoryObj } from '@storybook/react';

import { Input } from '@/components/ui/input';

const meta = {
  title: 'components/ui/Input',
  component: Input,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    label: {
      control: 'text',
      description: 'Input label',
      defaultValue: 'Username',
    },
    placeholder: {
      control: 'text',
      description: 'Placeholder text',
      defaultValue: 'Enter your username',
    },
    required: {
      control: 'boolean',
      description: 'Mark input as required',
      defaultValue: false,
    },
    disabled: {
      control: 'boolean',
      description: 'Disable the input',
      defaultValue: false,
    },
    className: { table: { disable: true } },
    rightAddon: { table: { disable: true } },
    variant: { table: { disable: true } },
    type: { table: { disable: true } },
    error: { table: { disable: true } },
  },
  args: {
    label: 'Username',
    placeholder: 'Enter your username',
    type: 'text',
    variant: 'default',
    required: false,
    rightAddon: undefined,
    disabled: false,
    error: '',
  },
} satisfies Meta<typeof Input>;

export default meta;

type Story = StoryObj<typeof Input>;

export const Default: Story = {
  args: {
    label: 'Username',
    placeholder: 'Enter your username',
  },
};

export const Disabled: Story = {
  args: {
    label: 'Username',
    placeholder: 'Enter your username',
    disabled: true,
  },
};

export const ActiveState: Story = {
  args: {
    label: 'Active Input',
    placeholder: 'This input is active',
  },
};
