import { JsonValue, JsonObject } from '@prisma/client/runtime/library';
import { Job } from '@prisma/client';
import {
  markJobAsCompleted,
  markJobAsFailed,
  markJobAsRetry,
  markJobAsRunning,
} from '@/helpers';
// import { sgMail } from '@/sendgrid';

export type CalendarStatusDetailsType = {
  calendarStatusId: number;
  performedById: number;
  performedByFirstName: string;
  performedByLastName: string;
  emailRecipientFirstName: string;
  emailRecipientLastName: string;
  fromDate: string;
  toDate: string;
  status: string;
};

export interface SendCalendarStatusEmailPayload extends JsonObject {
  action: string;
  userType: string;
  details: CalendarStatusDetailsType;
}

const isValidCalendarStatusPayload = (
  payload: JsonValue,
): payload is SendCalendarStatusEmailPayload[] => {
  return (
    Array.isArray(payload) &&
    payload.every(
      (item) =>
        item != null &&
        typeof item === 'object' &&
        'action' in item &&
        'userType' in item &&
        'details' in item &&
        typeof item.action === 'string' &&
        typeof item.userType === 'string' &&
        typeof item.details === 'object',
    )
  );
};

const sendCalendarStatusEmail = async (
  payload: SendCalendarStatusEmailPayload[],
  id: number,
  email: string,
) => {
  const msg = {
    to: email,
    from: 'noreply@example.co',
    templateId: process.env.SENDGRID_CALENDAR_STATUS_TEMPLATE,
    dynamicTemplateData: payload,
  };

  try {
    // await sgMail.send(msg);
    console.log(msg);
    await markJobAsCompleted(id);
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const handleCalendarStatusEmail = async (job: Job) => {
  if (isValidCalendarStatusPayload(job.payload)) {
    await markJobAsRunning(job.id);
    try {
      if (job.email) {
        await sendCalendarStatusEmail(job.payload, job.id, job.email);
      } else {
        markJobAsFailed(job, new Error('Email was not provided'));
      }
    } catch (error) {
      console.error(
        'Failed to send calendar status email with job id: ',
        job.id,
      );
      await markJobAsRetry(job, error as Error);
    }
  } else {
    markJobAsFailed(job, new Error('Invalid payload'));
  }
};
