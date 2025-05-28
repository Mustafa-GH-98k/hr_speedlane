import React from 'react';

import AnnualLeaveReport from '@/components/demo/annual-leave-report';
import AttendanceReport from '@/components/demo/attendance-report';
import BarChart from '@/components/demo/bar-chart';
import PieChart from '@/components/demo/pie-chart';
import SectionTitle from '@/components/shared/section-title';

const AnnualLeaveReportData = [
  {
    user: {
      name: 'Ghassan Dib',
      email: 'ghassan@speedlane.co',
    },
    leaveDate: '2024-08-31',
    numberOfDays: 4,
  },
];

const AttendanceReportData = [
  {
    user: {
      name: 'Ghassan Dib',
      email: 'ghassan@speedlane.co',
    },
    time: '2024-08-31 08:00',
    status: 'Late',
  },
];

const BarChartData = [
  { keyLabel: 'Full-time', value: 186 },
  { keyLabel: 'Contract', value: 305 },
  { keyLabel: 'Probation', value: 237 },
];

const PieChartData = [
  { keyLabel: 'completed', data: 275, fill: 'hsl(var(--chart-1))' },
  { keyLabel: 'in progress', data: 200, fill: 'hsl(var(--chart-2))' },
  { keyLabel: 'not done', data: 187, fill: 'hsl(var(--chart-3))' },
];

const chartConfig = {
  desktop: {
    label: 'Desktop',
    color: 'hsl(var(--chart-1))',
  },
};

const Demo = () => {
  return (
    <>
      <div className='p-5 flex justify-between space-x-4'>
        <div className='p-4 space-y-7 border rounded-xl w-full'>
          <SectionTitle title='Recent Attendance' image='touchid' />
          <AttendanceReport data={AttendanceReportData} />
        </div>
        <div className='p-4 space-y-7 border rounded-xl w-full'>
          <SectionTitle
            title='Annual Leave Report'
            image='arrow-right-circle'
          />
          <AnnualLeaveReport data={AnnualLeaveReportData} />
        </div>
      </div>
      <div className='grid grid-cols-4 gap-4 p-5'>
        <div className='p-4 space-y-7 border rounded-xl'>
          <SectionTitle title='User Status' image='users' />
          <BarChart
            chartData={BarChartData}
            chartConfig={chartConfig}
            title='Total Users'
          />
        </div>
        <div className='p-4 space-y-7 border rounded-xl'>
          <SectionTitle title='Task Summary' image='list-bullet' />
          <PieChart chartData={PieChartData} chartConfig={chartConfig} />
        </div>
      </div>
    </>
  );
};

export default Demo;
