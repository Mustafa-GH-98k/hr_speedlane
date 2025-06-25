import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Meta, StoryObj } from '@storybook/react';

import {
  ChartContainer,
  ChartLegendContent,
  ChartTooltipContent,
} from '@/components/shadcn-ui/chart';

// Sample data for the chart
const sampleData = [
  { name: 'Jan', value: 100 },
  { name: 'Feb', value: 200 },
  { name: 'Mar', value: 150 },
  { name: 'Apr', value: 250 },
  { name: 'May', value: 300 },
];

// Sample config
const chartConfig = {
  value: {
    label: 'Sales',
    color: '#6366F1',
  },
};

const meta = {
  title: 'components/ui/Chart',
  component: ChartContainer,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    className: { table: { disable: true } },
    config: { table: { disable: true } },
    children: { table: { disable: true } },
  },
  args: {
    config: chartConfig,
  },
} satisfies Meta<typeof ChartContainer>;

export default meta;

type Story = StoryObj<typeof ChartContainer>;

export const Default: Story = {
  render: (args) => (
    <div className='w-full h-64'>
      <ChartContainer {...args}>
        <ResponsiveContainer width='100%' height='100%'>
          <LineChart data={sampleData}>
            <CartesianGrid strokeDasharray='3 3' />
            <XAxis dataKey='name' />
            <YAxis />
            <Tooltip content={<ChartTooltipContent />} />
            <Legend content={<ChartLegendContent />} />
            <Line type='monotone' dataKey='value' stroke='#6366F1' />
          </LineChart>
        </ResponsiveContainer>
      </ChartContainer>
    </div>
  ),
};

export const CustomTooltip: Story = {
  render: (args) => (
    <div className='w-full h-64'>
      <ChartContainer {...args}>
        <ResponsiveContainer width='100%' height='100%'>
          <LineChart data={sampleData}>
            <CartesianGrid strokeDasharray='3 3' />
            <XAxis dataKey='name' />
            <YAxis />
            <Tooltip content={<ChartTooltipContent hideLabel />} />
            <Legend content={<ChartLegendContent />} />
            <Line type='monotone' dataKey='value' stroke='#6366F1' />
          </LineChart>
        </ResponsiveContainer>
      </ChartContainer>
    </div>
  ),
};

export const WithoutLegend: Story = {
  render: (args) => (
    <div className='w-full h-64'>
      <ChartContainer {...args}>
        <ResponsiveContainer width='100%' height='100%'>
          <LineChart data={sampleData}>
            <CartesianGrid strokeDasharray='3 3' />
            <XAxis dataKey='name' />
            <YAxis />
            <Tooltip content={<ChartTooltipContent />} />
            <Line type='monotone' dataKey='value' stroke='#6366F1' />
          </LineChart>
        </ResponsiveContainer>
      </ChartContainer>
    </div>
  ),
};
