'use client';

import { useMemo, useState } from 'react';
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  PaginationState,
  SortingState,
  useReactTable,
} from '@tanstack/react-table';

import { Button } from '@/components/shadcn-ui/button';
import { Checkbox } from '@/components/shadcn-ui/checkbox';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/shadcn-ui/table';
import Dropdown from '@/components/ui/dropdown';

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  pagination?: PaginationState;
  setPagination?: (pagination: PaginationState) => void;
  pageCount?: number;
  hasBulkActions?: boolean;
  showPagination?: boolean;
  showRowCountDropdown?: boolean;
  canEdit?: boolean;
  onEdit?: (row: TData) => void;
  canDelete?: boolean;
  onDelete?: (row: TData) => void;
}

const pageSizeOptions = [
  { label: '5', value: '5' },
  { label: '10', value: '10' },
  { label: '25', value: '25' },
  { label: '50', value: '50' },
  { label: '100', value: '100' },
];

export function DataTable<TData, TValue>({
  columns,
  data,
  pagination = { pageIndex: 0, pageSize: 10 },
  setPagination = () => {},
  pageCount = 1,
  hasBulkActions = false,
  showPagination = false,
  showRowCountDropdown = false,
  canEdit = false,
  onEdit = undefined,
  canDelete = false,
  onDelete = undefined,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState({});

  const table = useReactTable({
    data,
    columns,
    manualPagination: true,
    pageCount,
    onPaginationChange: (updater) => {
      const newPagination =
        typeof updater === 'function' ? updater(pagination) : updater;
      setPagination(newPagination);
    },
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      rowSelection,
      pagination,
    },
  });

  const totalRows = table.getRowCount();
  const { pageIndex, pageSize } = pagination;

  const { startEntry, endEntry } = useMemo(() => {
    const start = totalRows === 0 ? 0 : pageIndex * pageSize + 1;
    const end = Math.min((pageIndex + 1) * pageSize, totalRows);
    return { startEntry: start, endEntry: end };
  }, [pageIndex, pageSize, totalRows]);

  if (table.getRowModel().rows?.length === 0) {
    return (
      <div className='flex items-center justify-center h-96'>
        <p className='text-sm text-muted-foreground'>No users found.</p>
      </div>
    );
  }

  return (
    <div>
      <div>
        <Table>
          <TableHeader className='bg-greyscale-50'>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                <TableHead>
                  {hasBulkActions && (
                    <Checkbox
                      id='masterCheckbox'
                      checked={
                        table.getIsAllPageRowsSelected() ||
                        (table.getIsSomePageRowsSelected() && 'indeterminate')
                      }
                      onCheckedChange={(value) =>
                        table.toggleAllPageRowsSelected(!!value)
                      }
                    />
                  )}
                </TableHead>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </TableHead>
                  );
                })}
                {canEdit || canDelete ? <TableHead></TableHead> : null}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && 'selected'}
              >
                <TableCell>
                  {hasBulkActions && (
                    <Checkbox
                      id='selectRow'
                      checked={row.getIsSelected()}
                      onCheckedChange={(value) => row.toggleSelected(!!value)}
                    />
                  )}
                </TableCell>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
                {(canDelete || canEdit) && (
                  <TableCell className='flex space-x-2'>
                    {canEdit && onEdit && (
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() => {
                          onEdit?.(row.original);
                        }}
                      >
                        Edit
                      </Button>
                    )}
                    {canDelete && onDelete && (
                      <Button
                        variant='destructive'
                        size='sm'
                        onClick={() => {
                          onDelete?.(row.original);
                        }}
                      >
                        Delete
                      </Button>
                    )}
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div
        className={`flex flex-col gap-4 py-4 items-start md:flex-row md:items-center ${table.getPageCount() > 1 ? 'md:justify-between' : 'md:justify-end'}`}
      >
        {showPagination && table.getPageCount() > 1 && (
          <div className='flex items-center justify-center space-x-1 sm:justify-start'>
            <Button
              variant='outline'
              size='sm'
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              {'<'}
            </Button>

            {table.getPageCount() > 1 && (
              <>
                {Array.from({ length: Math.min(3, table.getPageCount()) }).map(
                  (_, i) => {
                    let startPage = Math.max(0, pageIndex - 1);
                    let endPage = Math.min(table.getPageCount(), startPage + 3);

                    // Adjust startPage if we are near the end
                    if (endPage === table.getPageCount()) {
                      startPage = Math.max(0, endPage - 3);
                    }

                    const currentPage = startPage + i;

                    if (currentPage >= table.getPageCount()) return null;

                    return (
                      <Button
                        key={currentPage}
                        variant={
                          currentPage === pageIndex ? 'default' : 'outline'
                        }
                        size='sm'
                        onClick={() => table.setPageIndex(currentPage)}
                      >
                        {currentPage + 1}
                      </Button>
                    );
                  },
                )}
              </>
            )}

            {pageIndex < table.getPageCount() - 3 && (
              <>
                <Button variant='outline' size='sm' disabled={true}>
                  {'...'}
                </Button>

                <Button
                  variant='outline'
                  size='sm'
                  onClick={() =>
                    table.setPageIndex(
                      Math.min(pageIndex + 10, table.getPageCount() - 1),
                    )
                  }
                >
                  {Math.min(pageIndex + 10, table.getPageCount())}
                </Button>
              </>
            )}

            <Button
              variant='outline'
              size='sm'
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              {'>'}
            </Button>
          </div>
        )}

        {showRowCountDropdown && (
          <div className='flex flex-col items-center gap-2 sm:flex-row sm:justify-center md:justify-end'>
            <span className='text-sm text-center sm:text-left'>
              Showing {startEntry} to {endEntry} of {totalRows} entries
            </span>
            <Dropdown
              options={pageSizeOptions}
              defaultValue={pageSize.toString()}
              placeholder='Rows per page'
              onValueChange={(value) => {
                setPagination({
                  pageIndex: 0,
                  pageSize: Number(value),
                });
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
