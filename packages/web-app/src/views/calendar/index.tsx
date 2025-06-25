'use client';

import { format } from 'date-fns';
import React, { useEffect, useState } from 'react';
import useSWR from 'swr';

import { Calendar as CalendarPicker } from '@/components/ui/calendar';
import { CalendarEventList } from '@/components/ui/calendar-event-list';
import { API_URL } from '@/lib/constants';
import { CalendarEvent } from '@/lib/event-utils';
import { fetcherWithQueryParams } from '@/lib/utils';

import AddStatus from './add-status';

type UserOption = {
  value: string;
  label: string;
};

const Calendar = () => {
  const queryParams = {
    locationId: '1',
    isHoliday: false,
  };
  const { data: statuses, isLoading: statusIsLoading } = useSWR(
    [`${API_URL}/calendar-event-types`, { params: queryParams }],
    fetcherWithQueryParams,
  );

  const [statusOptions, setStatusOptions] = React.useState<UserOption[]>([]);
  const [date, setDate] = useState<Date>(new Date());

  useEffect(() => {
    if (statuses && !statusIsLoading) {
      const options = statuses.data?.map?.((status: any) => ({
        value: status.id + '',
        label: status.name,
      }));
      setStatusOptions(options);
    }
  }, [statuses, statusIsLoading]);

  const {
    data: events,
    isLoading: eventsLoading,
    mutate: reloadEvents,
  } = useSWR<{
    data: CalendarEvent[];
  }>(
    [
      `${API_URL}/calendar-events`,
      {
        params: {
          locationId: '1',
          fromDate: format(date, 'yyyy-MM-dd'),
        },
      },
    ],
    fetcherWithQueryParams,
  );

  return (
    <div className='p-8'>
      <div className='flex flex-1 justify-center gap-12'>
        <div className='flex-1'>
          <CalendarEventList
            events={events?.data || []}
            loading={eventsLoading}
            fromDate={date}
          />
        </div>
        <div className='md:flex flex-col gap-6 hidden'>
          <AddStatus
            triggerClassName='absolute bottom-2 right-2 left-2 md:relative'
            onSuccess={reloadEvents}
          />

          <div className='relative bg-white rounded-lg shadow-sm'>
            <CalendarPicker
              mode='single'
              selected={date}
              onSelect={setDate}
              required
              autoFocus
            />
          </div>
          {/* status options */}
          <div className='flex flex-col gap-2 bg-white p-4 rounded-lg shadow-sm'>
            <h2 className='text-lg font-semibold'>Status Options</h2>
            {statusOptions.map((option) => (
              <div key={option.value} className='flex items-center gap-2 '>
                {option.label}
              </div>
            ))}
          </div>
        </div>
      </div>
      <AddStatus
        triggerClassName='fixed bottom-2 right-2 left-2 md:hidden'
        onSuccess={reloadEvents}
      />
    </div>
  );
};

export default Calendar;
