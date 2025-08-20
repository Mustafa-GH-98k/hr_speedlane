import React, { useCallback, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import useSWR from 'swr';
import z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@/components/shadcn-ui/button';
import DatePicker from '@/components/shared/date-picker';
import TimePicker from '@/components/shared/time-picker';
import Dropdown from '@/components/ui/dropdown';
import { Input } from '@/components/ui/input';
import RadioSelect from '@/components/ui/radio-select';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { API_URL } from '@/lib/constants';
import { performRequest } from '@/lib/perform-request';
import { authFetcher, fetcherWithQueryParams } from '@/lib/utils';

import { calendarStatusFormSchema } from './schema';

const RADIO_OPTIONS = [
  {
    value: 'all-day',
    label: 'All Day',
  },
  {
    value: 'custom-time',
    label: 'Custom Time',
  },
];

type UserOption = {
  value: string;
  label: string;
};

type FormValues = z.infer<typeof calendarStatusFormSchema>;

const queryParams = {
  locationId: '1',
  userId: '1',
  startsAt: '2022-01-01',
  endsAt: '2022-12-31',
};

const AddStatus = ({
  triggerClassName,
  onSuccess,
}: {
  triggerClassName?: string;
  onSuccess: () => void;
}) => {
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);
  const { data: users, isLoading } = useSWR(`${API_URL}/users`, authFetcher);

  const { data: statuses, isLoading: statusIsLoading } = useSWR(
    [`${API_URL}/calendar-event-types`, { params: queryParams }],
    fetcherWithQueryParams,
  );

  const [usersOptions, setUsersOptions] = React.useState<UserOption[]>([]);
  const [statusOptions, setStatusOptions] = React.useState<UserOption[]>([]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(calendarStatusFormSchema),
    defaultValues: {
      durationType: 'all-day',
    },
  });

  const durationType = watch('durationType');
  const showCustomTime = useMemo(
    () => durationType === 'custom-time',
    [durationType],
  );

  useEffect(() => {
    if (users && !isLoading) {
      const options = users.data?.map((user: any) => ({
        value: user.id + '',
        label: `${user.firstName} ${user.lastName}`,
      }));
      setUsersOptions(options);
    }

    if (statuses && !statusIsLoading) {
      const options = statuses.data?.map?.((status: any) => ({
        value: status.id + '',
        label: status.name,
      }));
      setStatusOptions(options);
    }
  }, [users, isLoading, statuses, statusIsLoading]);

  const applyTimeToDate = (date: Date, time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    const updatedDate = new Date(date);
    updatedDate.setHours(hours, minutes, 0, 0);
    return updatedDate;
  };

  const onSubmit = async (data: FormValues) => {
    let fromDateTime = data.fromDate;
    let toDateTime = data.toDate;

    if (data.durationType === 'custom-time') {
      fromDateTime = applyTimeToDate(data.fromDate, data.fromTime || '00:00');
      toDateTime = applyTimeToDate(data.toDate, data.toTime || '00:00');
    }

    performRequest({
      endpoint: '/calendar-events',
      method: 'post',
      data: {
        startDate: fromDateTime,
        endDate: toDateTime,
        calendarEventTypeId: parseInt(data.statusId, 10),
        description: data.description || undefined,
        forUserId: parseInt(data.employee),
        isFullDay: data.durationType === 'all-day',
      },
      onSuccess: () => {
        toast.success('Status created successfully');
        closeSheet();
        onSuccess();
      },
      onError: (error) => {
        toast.error(`Failed to create status: ${error.message}`);
      },
    });
  };

  const closeSheet = useCallback(() => {
    reset();
    setIsSheetOpen(false);
  }, [reset]);

  // Helper function to get combined date-time error message
  const getDateTimeError = (
    dateField: keyof FormValues,
    timeField?: keyof FormValues,
  ) => {
    if (errors[dateField]?.message) return errors[dateField]?.message;
    if (timeField && errors[timeField]?.message)
      return errors[timeField]?.message;
    return undefined;
  };

  return (
    <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
      <SheetTrigger asChild>
        <Button className={triggerClassName}>Add Status</Button>
      </SheetTrigger>
      <SheetContent className='flex flex-1 flex-col overflow-scroll'>
        <form className='flex-1' onSubmit={handleSubmit(onSubmit)}>
          <SheetHeader>
            <SheetTitle>Add Status</SheetTitle>
          </SheetHeader>

          <div className='flex flex-col space-y-4 pt-4'>
            <div className='flex flex-col gap-4'>
              <div>
                <Dropdown
                  className='h-12'
                  label='Employee'
                  placeholder='Select an employee'
                  options={usersOptions}
                  value={watch('employee')}
                  onValueChange={(value) => setValue('employee', value)}
                  onClear={() => setValue('employee', '')}
                />
                {errors.employee && (
                  <p className='mt-1 text-sm text-red-500'>
                    {errors.employee.message}
                  </p>
                )}
              </div>

              <div>
                <Dropdown
                  className='h-12'
                  label='Reason'
                  placeholder='Choose a reason'
                  options={statusOptions || []}
                  value={watch('statusId')}
                  onValueChange={(value) => setValue('statusId', value)}
                  onClear={() => setValue('statusId', '')}
                />
                {errors.statusId && (
                  <p className='mt-1 text-sm text-red-500'>
                    {errors.statusId.message}
                  </p>
                )}
              </div>

              <Input
                {...register('description', {
                  required: 'Description is required',
                })}
                label='Description'
                error={errors.description?.message}
              />

              <RadioSelect
                className='flex justify-between items-center'
                options={RADIO_OPTIONS}
                selectedOption={watch('durationType')}
                onChange={(value) =>
                  setValue('durationType', value as 'all-day' | 'custom-time')
                }
              />

              <div>
                <label className='text-sm font-medium text-muted-foreground'>
                  From
                </label>
                <div className='flex items-center gap-2 mt-1'>
                  <DatePicker
                    date={watch('fromDate')}
                    onDateChange={(date) =>
                      setValue('fromDate', date || new Date())
                    }
                  />
                  {showCustomTime && (
                    <TimePicker
                      time={watch('fromTime') || '00:00'}
                      onTimeChange={(time) =>
                        setValue('fromTime', time || '00:00')
                      }
                    />
                  )}
                </div>
                {getDateTimeError(
                  'fromDate',
                  showCustomTime ? 'fromTime' : undefined,
                ) && (
                  <p className='mt-1 text-sm text-red-500'>
                    {getDateTimeError(
                      'fromDate',
                      showCustomTime ? 'fromTime' : undefined,
                    )}
                  </p>
                )}
              </div>

              <div>
                <label className='text-sm font-medium text-muted-foreground'>
                  To
                </label>
                <div className='flex items-center gap-2 mt-1'>
                  <DatePicker
                    date={watch('toDate')}
                    onDateChange={(date) =>
                      setValue('toDate', date || new Date())
                    }
                  />
                  {showCustomTime && (
                    <TimePicker
                      time={watch('toTime') || '00:00'}
                      onTimeChange={(time) =>
                        setValue('toTime', time || '00:00')
                      }
                    />
                  )}
                </div>
                {getDateTimeError(
                  'toDate',
                  showCustomTime ? 'toTime' : undefined,
                ) && (
                  <p className='mt-1 text-sm text-red-500'>
                    {getDateTimeError(
                      'toDate',
                      showCustomTime ? 'toTime' : undefined,
                    )}
                  </p>
                )}
              </div>
            </div>
          </div>

          <SheetFooter className='mt-10'>
            <SheetClose asChild>
              <Button
                className='w-full'
                size='lg'
                variant='outline'
                onClick={closeSheet}
              >
                Cancel
              </Button>
            </SheetClose>
            <Button
              className='w-full'
              size='lg'
              type='submit'
              variant='secondary'
            >
              Create Status
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
};

export default AddStatus;
