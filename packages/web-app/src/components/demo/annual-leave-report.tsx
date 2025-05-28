import React from 'react';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/shadcn-ui/table';
import UserCard, { UserProps } from '@/components/shared/user-card';

type AnnualLeaveReportProps = {
  data: {
    user: UserProps;
    leaveDate: string;
    numberOfDays: number;
  }[];
};

const AnnualLeaveReport = ({ data }: AnnualLeaveReportProps) => {
  return (
    <Table>
      <TableHeader className='bg-gray-100'>
        <TableRow>
          <TableHead>User</TableHead>
          <TableHead>Leave Date</TableHead>
          <TableHead>Days</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((user, index: number) => (
          <TableRow key={index}>
            <TableCell>
              <UserCard {...user.user} />
            </TableCell>
            <TableCell>{user.leaveDate}</TableCell>
            <TableCell>
              {user.numberOfDays === 1
                ? `${user.numberOfDays} day`
                : `${user.numberOfDays} days`}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default AnnualLeaveReport;
