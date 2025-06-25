import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';

import { Button } from '@/components/shadcn-ui/button';

// Manually define the variant and size options based on the known cva config
const variantOptions = [
  'default',
  'destructive',
  'outline',
  'secondary',
  'ghost',
  'link',
];
const sizeOptions = ['default', 'sm', 'md', 'lg'];

const meta = {
  title: 'components/ui/Button',
  component: Button,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: variantOptions,
      description: 'Button style variant',
    },
    size: {
      control: 'select',
      options: sizeOptions,
      description: 'Button size variant',
    },
    children: {
      control: 'text',
      description: 'Button text',
      defaultValue: 'Click me',
    },
    onClick: { action: 'clicked' },

    asChild: { table: { disable: true } },
  },
  args: {
    variant: 'default',
    size: 'default',
    children: 'Button',
    onClick: fn(),
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof Button>;

export const Default: Story = {
  args: {
    variant: 'default',
    size: 'default',
    children: 'Button',
  },
};

export const Secondary: Story = {
  args: {
    variant: 'secondary',
    children: 'Secondary Button',
  },
};

export const Destructive: Story = {
  args: {
    variant: 'destructive',
    children: 'Destructive Button',
  },
};

export const Outline: Story = {
  args: {
    variant: 'outline',
    children: 'Outline Button',
  },
};

export const Ghost: Story = {
  args: {
    variant: 'ghost',
    children: 'Ghost Button',
  },
};

export const Link: Story = {
  args: {
    variant: 'link',
    children: 'Link Button',
  },
};
