import React from 'react';

import { Badge } from '@/components/shadcn-ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/shadcn-ui/table';
import UserCard, { UserProps } from '@/components/shared/user-card';

const getBadgeVariant = (status: string) => {
  switch (status) {
    case 'Late':
      return 'destructive';
    case 'Inside':
      return 'secondary';
    default:
      return 'default';
  }
};

type AttendanceReportProps = {
  data: {
    user: UserProps;
    time: string;
    status: string;
  }[];
};

const AttendanceReport = ({ data }: AttendanceReportProps) => {
  return (
    <div>
      <Table>
        <TableHeader className='bg-gray-100'>
          <TableRow>
            <TableHead>User</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Date Time</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((user, index: number) => (
            <TableRow key={index}>
              <TableCell>
                <UserCard {...user.user} />
              </TableCell>
              <TableCell>
                <Badge variant={getBadgeVariant(user.status)}>
                  {user.status}
                </Badge>
              </TableCell>
              <TableCell>{user.time}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default AttendanceReport;
