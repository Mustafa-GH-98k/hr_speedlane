import { z } from 'zod';

export const calendarStatusFormSchema = z
  .object({
    employee: z.string({
      required_error: 'Employee is required',
    }),
    statusId: z.string({
      required_error: 'Reason is required',
    }),
    description: z
      .string()
      .optional()
      .transform((val) => val || undefined),
    durationType: z.enum(['all-day', 'custom-time']),
    fromDate: z
      .date({
        required_error: 'Start date is required',
      })
      .refine((date) => date >= new Date(new Date().setHours(0, 0, 0, 0)), {
        message: 'Start date cannot be in the past',
      }),
    toDate: z.date({
      required_error: 'End date is required',
    }),
    fromTime: z.string().optional(),
    toTime: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    // Clear time part for date comparison
    const today = new Date(new Date().setHours(0, 0, 0, 0));

    // Validate that fromDate is not in the past
    if (data.fromDate < today) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Start date cannot be in the past',
        path: ['fromDate'],
      });
    }

    // Validate that end date is after start date
    if (data.toDate < data.fromDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'End date must be after start date',
        path: ['toDate'],
      });
    }

    // For custom-time duration, validate the complete date-time combination
    if (data.durationType === 'custom-time') {
      if (!data.fromDate && !data.fromTime) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Start date is required',
          path: ['fromTime'],
        });
      }

      if (!data.toDate && !data.toTime) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'End date is required',
          path: ['toTime'],
        });
      }

      if (data.fromTime && data.toTime) {
        const fromDateTime = new Date(data.fromDate);
        const toDateTime = new Date(data.toDate);
        const [fromHours, fromMinutes] = data.fromTime.split(':').map(Number);
        const [toHours, toMinutes] = data.toTime.split(':').map(Number);

        fromDateTime.setHours(fromHours, fromMinutes);
        toDateTime.setHours(toHours, toMinutes);

        if (toDateTime <= fromDateTime) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'End date must be after start date',
            path: ['toTime'],
          });
        }

        // If start date is today, validate start time is not in the past
        if (data.fromDate.getTime() === today.getTime()) {
          const now = new Date();
          const currentHours = now.getHours();
          const currentMinutes = now.getMinutes();

          if (
            fromHours < currentHours ||
            (fromHours === currentHours && fromMinutes < currentMinutes)
          ) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: 'Start time cannot be in the past',
              path: ['fromTime'],
            });
          }
        }
      }
    }
  });
