import prisma from '@/prisma';
import { Job, JobType, JobStatus } from '@prisma/client';
import { markJobAsFailed, markJobAsRetry } from '@/helpers';
import { handleLoginEmail } from '@/jobs/handleLoginEmail';
import { handleCalendarStatusEmail } from '@/jobs/handleCalendarStatusEmail';

export const runPendingJobs = async () => {
  try {
    const pendingJobs = await prisma.job.findMany({
      where: { status: JobStatus.PENDING, delayUntil: { lte: new Date() } },
      orderBy: { priority: 'desc' },
      take: 50,
    });

    // Run all jobs concurrently and wait until all have finished
    // Use Promise.all so jobs run in parallel (not one-by-one) even inside this async function

    await Promise.all(
      pendingJobs.map(async (job: Job) => {
        try {
          await executeJob(job);
        } catch (error) {
          await markJobAsRetry(job, error as Error);
        }
      }),
    );
  } catch (error) {
    // TODO log error to a monitoring service
    console.error('Error running jobs:', error);
  }
};

export const runRetryJobs = async () => {
  try {
    const pendingJobs = await prisma.job.findMany({
      where: { status: JobStatus.RETRY },
      orderBy: { priority: 'desc' },
      take: 50,
    });

    await Promise.all(
      pendingJobs.map(async (job: Job) => {
        try {
          await executeJob(job);
        } catch (error) {
          await markJobAsFailed(job, error as Error);
        }
      }),
    );
  } catch (error) {
    // TODO log error to a monitoring service
    console.error('Error running jobs:', error);
  }
};

const executeJob = async (job: Job) => {
  switch (job.type) {
    case JobType.SEND_LOGIN_EMAIL:
      handleLoginEmail(job);
      break;
    case JobType.SEND_CALENDAR_STATUS_EMAIL:
      handleCalendarStatusEmail(job);
      break;
    default:
      // TODO log error to a monitoring service
      break;
  }
};
