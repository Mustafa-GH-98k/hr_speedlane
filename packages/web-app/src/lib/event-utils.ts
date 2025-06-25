import { isSameDay } from 'date-fns';

export type CalendarEvent = {
  id: number;
  startDate: string;
  endDate: string;
  isFullDay: boolean;
  approved: boolean;
  description: string | null;
  calendarEventType: {
    id: number;
    name: string;
  };
  user: {
    id: number;
    firstName: string;
    lastName: string;
    locationId: number | null;
  };
  location: null;
};

export type ApiResponse = {
  data: CalendarEvent[];
  count: number;
};

export const groupEventsByDay = (events: CalendarEvent[], fromDate?: Date) => {
  // Convert string dates to Date objects and flatten multi-day events
  const eventsWithDates = events.flatMap((event) => {
    const startDate = new Date(event.startDate);
    const endDate = new Date(event.endDate);

    // If it's a single day event or same day
    if (isSameDay(startDate, endDate)) {
      // Skip if event is before fromDate
      if (fromDate && startDate < new Date(fromDate.setHours(0, 0, 0, 0))) {
        return [];
      }
      return [
        {
          ...event,
          date: startDate,
          from: startDate,
          to: endDate,
        },
      ];
    }

    // For multi-day events, create an entry for each day
    const days = [];
    let currentDate = new Date(startDate);

    // Adjust currentDate to fromDate if it's before
    if (fromDate) {
      const fromDateStart = new Date(fromDate.setHours(0, 0, 0, 0));
      if (currentDate < fromDateStart) {
        currentDate = new Date(fromDateStart);
      }
    }

    while (currentDate <= endDate) {
      days.push({
        ...event,
        date: new Date(currentDate),
        from: new Date(currentDate.setHours(0, 0, 0, 0)),
        to: new Date(currentDate.setHours(23, 59, 59, 999)),
      });
      currentDate = new Date(currentDate.setDate(currentDate.getDate() + 1));
    }

    return days;
  });

  const sorted = [...eventsWithDates].sort(
    (a, b) => a.date.getTime() - b.date.getTime(),
  );

  const groups: { date: Date; events: typeof eventsWithDates }[] = [];

  sorted.forEach((event) => {
    const last = groups[groups.length - 1];
    if (last && isSameDay(last.date, event.date)) {
      last.events.push(event);
    } else {
      groups.push({ date: event.date, events: [event] });
    }
  });

  return groups;
};
