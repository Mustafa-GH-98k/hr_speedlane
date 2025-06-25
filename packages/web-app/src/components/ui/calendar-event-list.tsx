'use client';

import { useMemo, useState } from 'react';

import { Button } from '@/components/shadcn-ui/button';
import { CalendarEvent, groupEventsByDay } from '@/lib/event-utils';

import { EventDayGroup } from './event-day-group';

const PAGE_SIZE = 5;

type CalendarEventListProps = {
  events: CalendarEvent[];
  loading?: boolean;
  fromDate?: Date;
};

export const CalendarEventList = ({
  events,
  loading,
  fromDate,
}: CalendarEventListProps) => {
  const [page, setPage] = useState(0);

  const grouped = useMemo(() => {
    let groupedEvents = groupEventsByDay(events, fromDate);

    return groupedEvents;
  }, [events, fromDate]);

  // Pagination logic: each page is 5 days
  const paginatedGroups = useMemo(() => {
    const end = (page + 1) * PAGE_SIZE;
    return grouped.slice(0, end);
  }, [grouped, page]);

  if (loading) {
    return (
      <div className='text-center text-muted-foreground py-8'>
        Loading events...
      </div>
    );
  }

  return (
    <div className='flex flex-col flex-1'>
      {paginatedGroups.length === 0 && (
        <div className='text-center text-muted-foreground py-8'>
          No events found.
        </div>
      )}
      {paginatedGroups.map((group) => (
        <EventDayGroup
          key={group.date.toISOString()}
          date={group.date}
          events={group.events}
        />
      ))}
      {paginatedGroups.length < grouped.length && (
        <div className='flex justify-center mb-8'>
          <Button
            variant='outline'
            className='bg-white'
            onClick={() => setPage((p) => p + 1)}
          >
            Load More
          </Button>
        </div>
      )}
    </div>
  );
};
