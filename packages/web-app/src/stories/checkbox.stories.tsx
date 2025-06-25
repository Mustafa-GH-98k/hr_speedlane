import type { Meta, StoryObj } from '@storybook/react';

import { Checkbox } from '@/components/shadcn-ui/checkbox';

const meta = {
  title: 'components/ui/Checkbox',
  component: Checkbox,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    className: { table: { disable: true } },
    checked: {
      control: 'boolean',
      description: 'Checkbox checked state',
      defaultValue: false,
    },
    disabled: {
      control: 'boolean',
      description: 'Disable the checkbox',
      defaultValue: false,
    },
    required: {
      control: 'boolean',
      description: 'Marks the checkbox as required',
      defaultValue: false,
    },
    onCheckedChange: { action: 'changed' },
  },
  args: {
    checked: false,
    disabled: false,
    required: false,
  },
} satisfies Meta<typeof Checkbox>;

export default meta;

type Story = StoryObj<typeof Checkbox>;

export const Default: Story = {
  args: {
    checked: false,
  },
};

export const Checked: Story = {
  args: {
    checked: true,
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    checked: false,
  },
};

export const CheckedDisabled: Story = {
  args: {
    disabled: true,
    checked: true,
  },
};
