'use client';

import { format } from 'date-fns';

import { Avatar, AvatarFallback } from '@/components/shadcn-ui/avatar';

type EventItemProps = {
  event: {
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
  };
};

export const EventItem = ({ event }: EventItemProps) => {
  return (
    <div
      className={`flex items-center bg-card rounded-lg shadow-sm px-4 py-3 gap-4 ${
        !event.approved ? 'opacity-70 border-l-4 border-yellow-500' : ''
      }`}
    >
      <Avatar>
        <AvatarFallback>
          {event.user.firstName.charAt(0)}
          {event.user.lastName.charAt(0)}
        </AvatarFallback>
      </Avatar>
      <div className='flex-1'>
        <div className='font-medium'>
          {event.user.firstName} {event.user.lastName} •{' '}
          {event.calendarEventType.name}
          {!event.approved && ' (Pending)'}
        </div>
        {event.description && (
          <div className='text-sm text-muted-foreground'>
            {event.description}
          </div>
        )}
      </div>
      <div className='text-xs text-muted-foreground'>
        {event.isFullDay
          ? 'All Day'
          : `${format(new Date(event.startDate), 'HH:mm')} - ${format(new Date(event.endDate), 'HH:mm')}`}
      </div>
    </div>
  );
};
