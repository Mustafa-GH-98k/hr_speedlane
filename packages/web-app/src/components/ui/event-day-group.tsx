'use client';

import { format } from 'date-fns';

import { EventItem } from './event-item';

type EventDayGroupProps = {
  date: Date;
  events: {
    id: number;
    startDate: string;
    endDate: string;
    isFullDay: boolean;
    approved: boolean;
    description: string | null;
    calendarEventType: {
      name: string;
    };
    user: {
      firstName: string;
      lastName: string;
    };
  }[];
};

export const EventDayGroup = ({ date, events }: EventDayGroupProps) => {
  return (
    <div className='mb-8'>
      <div className='text-lg font-bold mb-4 text-primary'>
        {format(date, 'EEEE, MMMM d, yyyy')}
      </div>
      <div className='space-y-2'>
        {events.map((event) => (
          <EventItem key={`${event.id}-${date.toISOString()}`} event={event} />
        ))}
      </div>
    </div>
  );
};
