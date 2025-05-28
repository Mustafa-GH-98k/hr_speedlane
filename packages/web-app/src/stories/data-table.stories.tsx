import type { Meta, StoryObj } from '@storybook/react';
import { ColumnDef } from '@tanstack/react-table';

import { DataTable } from '@/components/ui/data-table';

// Sample data
const sampleData = [
  { id: 1, name: 'John Doe', age: 30, role: 'Developer' },
  { id: 2, name: 'Jane Smith', age: 25, role: 'Designer' },
  { id: 3, name: 'Mike Johnson', age: 40, role: 'Manager' },
  { id: 4, name: 'Emily Davis', age: 35, role: 'HR' },
];

// Sample column definitions
const sampleColumns: ColumnDef<(typeof sampleData)[number]>[] = [
  {
    accessorKey: 'id',
    header: 'ID',
    cell: (info) => info.getValue(),
  },
  {
    accessorKey: 'name',
    header: 'Name',
    cell: (info) => info.getValue(),
  },
  {
    accessorKey: 'age',
    header: 'Age',
    cell: (info) => info.getValue(),
  },
  {
    accessorKey: 'role',
    header: 'Role',
    cell: (info) => info.getValue(),
  },
];

const meta = {
  title: 'components/ui/DataTable',
  component: DataTable,
  tags: ['autodocs'],
  argTypes: {
    columns: { table: { disable: true } },
    data: { table: { disable: true } },
    hasBulkActions: {
      control: 'boolean',
      description: 'Show bulk selection checkbox',
      defaultValue: false,
    },
    showPagination: {
      control: 'boolean',
      description: 'Display pagination controls',
      defaultValue: false,
    },
    canEdit: {
      control: 'boolean',
      description: 'Enable edit button for each row',
      defaultValue: false,
    },
    canDelete: {
      control: 'boolean',
      description: 'Enable delete button for each row',
      defaultValue: false,
    },
    onEdit: { action: 'edit clicked' },
    onDelete: { action: 'delete clicked' },
    showRowCountDropdown: { table: { disable: true } },
  },
  args: {
    columns: sampleColumns,
    data: sampleData,
    hasBulkActions: false,
    showPagination: false,
    showRowCountDropdown: false,
    canEdit: false,
    canDelete: false,
  },
} satisfies Meta<typeof DataTable<any, any>>;

export default meta;

type Story = StoryObj<typeof DataTable<any, any>>;

export const Default: Story = {
  args: {
    columns: sampleColumns,
    data: sampleData,
  },
};

export const WithBulkActions: Story = {
  args: {
    columns: sampleColumns,
    data: sampleData,
    hasBulkActions: true,
  },
};

export const WithPagination: Story = {
  args: {
    columns: sampleColumns,
    data: sampleData,
    showPagination: true,
  },
};

export const WithEditAndDelete: Story = {
  args: {
    columns: sampleColumns,
    data: sampleData,
    canEdit: true,
    canDelete: true,
  },
};
