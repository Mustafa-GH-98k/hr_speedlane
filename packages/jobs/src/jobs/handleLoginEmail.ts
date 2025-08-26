import { JsonValue, JsonObject } from '@prisma/client/runtime/library';
import { Job } from '@prisma/client';
import {
  markJobAsCompleted,
  markJobAsFailed,
  markJobAsRetry,
  markJobAsRunning,
} from '@/helpers';
// import { sgMail } from '@/sendgrid';

interface SendLoginEmailPayload extends JsonObject {
  token: string;
}

const isValidLoginPayload = (
  payload: JsonValue,
): payload is SendLoginEmailPayload => {
  return (
    payload !== null &&
    typeof payload === 'object' &&
    'token' in payload &&
    typeof payload.token === 'string'
  );
};

const sendLoginEmail = async (to: string, token: string, id: number) => {
  // TODO: change from email and login link to use env vars
  const msg = {
    to,
    from: 'noreply@example.co',
    templateId: process.env.SENDGRID_LOGIN_TEMPLATE,
    dynamicTemplateData: {
      login_link: `http://localhost:3000/login/${token}`,
    },
  };
  console.log(msg);
  

  try {
    // await sgMail.send(msg);
    await markJobAsCompleted(id);
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const handleLoginEmail = async (job: Job) => {
  if (isValidLoginPayload(job.payload)) {
    // TODO: add rate limiting to prevent abuse
    await markJobAsRunning(job.id);
    const { token } = job.payload;
    try {
      if (job.email) {
        await sendLoginEmail(job.email, token, job.id);
      } else {
        markJobAsFailed(job, new Error('Email was not provided'));
      }
    } catch (error) {
      console.error('Failed to send login email with job id: ', job.id);
      await markJobAsRetry(job, error as Error);
    }
  } else {
    await markJobAsFailed(job, new Error('Invalid payload'));
  }
};
