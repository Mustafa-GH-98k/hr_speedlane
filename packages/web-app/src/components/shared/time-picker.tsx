'use client';

import { Clock } from 'lucide-react';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { Button } from '@/components/shadcn-ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

interface TimePickerProps {
  initialTime?: string; // Format: 'HH:mm'
  onTimeChange?: (time: string | undefined) => void;
  time: string | undefined;
  use24Hour?: boolean;
}

const generateHours = (use24Hour: boolean) => {
  const hours = [];
  for (let i = 0; i < (use24Hour ? 24 : 12); i++) {
    hours.push(i === 0 && !use24Hour ? 12 : i);
  }
  return hours;
};

const minutes = Array.from({ length: 60 }, (_, i) => i);

const TimePicker: React.FC<TimePickerProps> = ({
  initialTime,
  onTimeChange,
  time: selectedTime,
  use24Hour = true,
}) => {
  const [time, setTime] = useState<string | undefined>(
    selectedTime || initialTime,
  );
  const [open, setOpen] = useState(false);

  const hoursRef = useRef<(HTMLButtonElement | null)[]>([]);
  const minutesRef = useRef<(HTMLButtonElement | null)[]>([]);

  const [selectedHour, selectedMinute] = useMemo(() => {
    if (!time) return [undefined, undefined];
    const [h, m] = time.split(':').map(Number);
    return [h, m];
  }, [time]);

  const handleTimeChange = useCallback(
    (hour: number, minute: number) => {
      const newTime = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
      setTime(newTime);
      onTimeChange?.(newTime);
    },
    [onTimeChange],
  );

  const hours = useMemo(() => generateHours(use24Hour), [use24Hour]);

  useEffect(() => {
    if (open) {
      setTimeout(() => {
        if (selectedHour !== undefined && hoursRef.current[selectedHour]) {
          hoursRef.current[selectedHour]?.scrollIntoView({
            block: 'center',
            behavior: 'smooth',
          });
        }
        if (
          selectedMinute !== undefined &&
          minutesRef.current[selectedMinute]
        ) {
          minutesRef.current[selectedMinute]?.scrollIntoView({
            block: 'center',
            behavior: 'smooth',
          });
        }
      }, 0); // defer scroll until refs rendered
    }
  }, [open, selectedHour, selectedMinute]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className='flex-1' asChild>
        <Button
          variant='outline'
          className={cn(
            'justify-start text-left font-normal h-12 w-full',
            !time && 'text-muted-foreground',
          )}
        >
          <Clock className='mr-2 h-4 w-4 text-muted-foreground' />
          {time ? time : <span>Pick a time</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-48 p-2' portalled={false}>
        <div className='flex space-x-2'>
          <div className='flex flex-col flex-1 h-48 overflow-y-auto no-scrollbar'>
            {hours.map((hour) => (
              <button
                key={hour}
                ref={(el) => {
                  hoursRef.current[hour] = el;
                }}
                className={cn(
                  'text-sm  py-1 rounded text-center hover:bg-accent hover:text-accent-foreground',
                  hour === selectedHour &&
                    'bg-primary text-primary-foreground hover:bg-primary-300',
                )}
                onClick={() => handleTimeChange(hour, selectedMinute ?? 0)}
              >
                {hour.toString().padStart(2, '0')}
              </button>
            ))}
          </div>
          <div className='flex flex-col flex-1 h-48 overflow-y-auto no-scrollbar'>
            {minutes.map((minute) => (
              <button
                key={minute}
                ref={(el) => {
                  minutesRef.current[minute] = el;
                }}
                className={cn(
                  'text-sm  py-1 rounded text-center hover:bg-accent hover:text-accent-foreground',
                  minute === selectedMinute &&
                    'bg-primary text-primary-foreground hover:bg-primary-300',
                )}
                onClick={() => handleTimeChange(selectedHour ?? 0, minute)}
              >
                {minute.toString().padStart(2, '0')}
              </button>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default TimePicker;
