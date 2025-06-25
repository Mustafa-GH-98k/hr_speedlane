'use client';

import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import React, { useCallback, useState } from 'react';

import { Button } from '@/components/shadcn-ui/button';
import { Calendar as CalendarPicker } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

interface DatePickerProps {
  initialDate?: Date;
  onDateChange?: (date: Date | undefined) => void;
  date: Date | undefined;
}

const DatePicker: React.FC<DatePickerProps> = ({
  initialDate,
  onDateChange,
  date: selectedDate,
}) => {
  const [date, setDate] = useState<Date | undefined>(
    selectedDate || initialDate,
  );
  const handleDateChange = useCallback(
    (newDate: Date | undefined) => {
      setDate(newDate);
      onDateChange?.(newDate);
    },
    [onDateChange],
  );

  return (
    <Popover>
      <PopoverTrigger className='flex-1' asChild>
        <Button
          variant={'outline'}
          className={cn(
            'justify-start text-left font-normal h-12',
            !date && 'text-muted-foreground',
          )}
        >
          <CalendarIcon className='mr-2 h-4 w-4' />
          {date ? format(date, 'PPP') : <span>Pick a date</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-auto p-0' portalled={false}>
        <CalendarPicker
          mode='single'
          selected={date}
          onSelect={handleDateChange}
          autoFocus
        />
      </PopoverContent>
    </Popover>
  );
};

export default DatePicker;
