import type { Meta, StoryObj } from '@storybook/react';

import { Badge } from '@/components/shadcn-ui/badge';

// Manually define the variant options based on the badgeVariants configuration
const variantOptions = [
  'default',
  'secondary',
  'destructive',
  'outline',
  'pending',
  'completed',
];

const meta = {
  title: 'components/ui/Badge',
  component: Badge,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: variantOptions,
      description: 'Badge style variant',
    },
    children: {
      control: 'text',
      description: 'Badge text',
      defaultValue: 'Badge Text',
    },
    className: {
      table: { disable: true },
    },
  },
  args: {
    variant: 'default',
    children: 'Badge Text',
  },
} satisfies Meta<typeof Badge>;

export default meta;

type Story = StoryObj<typeof Badge>;

export const Default: Story = {
  args: {
    variant: 'default',
    children: 'Default Badge',
  },
};

export const Secondary: Story = {
  args: {
    variant: 'secondary',
    children: 'Secondary Badge',
  },
};

export const Destructive: Story = {
  args: {
    variant: 'destructive',
    children: 'Destructive Badge',
  },
};

export const Outline: Story = {
  args: {
    variant: 'outline',
    children: 'Outline Badge',
  },
};
