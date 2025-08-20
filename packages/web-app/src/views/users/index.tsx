'use client';

import axios from 'axios';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useMemo } from 'react';
import useSWR from 'swr';
import { ColumnDef, PaginationState } from '@tanstack/react-table';

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/shadcn-ui/avatar';
import { DataTable } from '@/components/ui/data-table';
import { API_URL } from '@/lib/constants';
import { capitalize, authFetcher, getInitials } from '@/lib/utils';
import { authApi } from '@/lib/api';

export type User = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  reportsToId: number;
  role: UserRole;
};

enum UserRole {
  admin = 'ADMIN',
  manager = 'MANAGER',
  employee = 'EMPLOYEE',
}

const createColumns = (data: User[]): ColumnDef<User>[] => {
  return [
    {
      accessorKey: 'firstName',
      header: () => {
        return <div className='flex items-center gap-2'>Employee Name</div>;
      },
      cell: ({ row }) => {
        const user = row.original;

        return (
          <Link
            key={user.id}
            href={`/users/${user.id}`}
            className='flex gap-3 items-center'
          >
            <Avatar className='h-8 w-8'>
              <AvatarImage
                //TODO: use user image
                src='https://example.com/user-image.jpg'
                alt={`${user.firstName} ${user.lastName}`}
              />
              <AvatarFallback>
                {getInitials(user.firstName, user.lastName)}
              </AvatarFallback>
            </Avatar>
            <div className='flex flex-col'>
              <strong>{`${user.firstName} ${user.lastName}`}</strong>
              <span>{user.email}</span>
            </div>
          </Link>
        );
      },
    },
    {
      accessorKey: 'email',
      header: 'Email',
      cell: ({ row }) => {
        const user = row.original;
        return <div>{user.email}</div>;
      },
    },
    {
      accessorKey: 'role',
      header: 'Role',
      cell: ({ row }) => {
        const { role } = row.original;
        return <div>{capitalize(role)}</div>;
      },
    },
    {
      accessorKey: 'reportsToId',
      header: 'Reports To',
      cell: ({ row }) => {
        const user = row.original;
        const reportsToUser = data.find((u) => u.id === user.reportsToId);
        if (!reportsToUser) return <div>-</div>;
        const reportsToName = `${reportsToUser.firstName} ${reportsToUser.lastName}`;
        return <Link href={`/users/${user.reportsToId}`}>{reportsToName}</Link>;
      },
    },
  ];
};

const Users = () => {
  const { data: usersCount } = useSWR(`${API_URL}/users/count`, authFetcher);

  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const router = useRouter();
  const {
    data: users,
    error,
    isLoading,
    mutate,
  } = useSWR(
    `${API_URL}/users?page=${pagination.pageIndex}&limit=${pagination.pageSize}`,
    authFetcher,
  );

  const pageCount = useMemo(() => {
    if (!usersCount || !usersCount.count) return 0;
    return Math.ceil(usersCount.count / pagination.pageSize);
  }, [pagination.pageSize, usersCount]);

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error fetching users</div>;

  const deleteUser = async (id: number) => {
    try {
      await authApi.delete(`${API_URL}/users/${id}`, {
        withCredentials: true,
      });
    } catch (error) {
      console.error('Error deleting user:', error);
    } finally {
      mutate();
    }
  };

  return (
    <div className='p-4'>
      <DataTable
        columns={createColumns(users.data)}
        data={users.data}
        showRowCountDropdown
        showPagination
        pagination={pagination}
        setPagination={setPagination}
        pageCount={pageCount}
        canEdit
        onEdit={({ id }) => {
          router.push(`/users/${id}`);
        }}
        canDelete
        onDelete={({ id, firstName, lastName }) => {
          // TODO: Add confirmation modal
          if (
            confirm(`Are you sure you want to delete ${firstName} ${lastName}?`)
          ) {
            deleteUser(id);
          }
        }}
      />
    </div>
  );
};

export default Users;
