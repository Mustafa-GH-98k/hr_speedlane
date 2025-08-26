import { runPendingJobs, runRetryJobs } from '@/jobs';
import prisma from '@/prisma';
import cron from 'node-cron';

// Cron job that runs every 10 seconds
const pendingJobCron = cron.schedule('*/10 * * * * *', async () => {
  console.log('Running pending jobs...');
  await runPendingJobs();
});

// Cron job that runs every 1 minute
const retryJobCron = cron.schedule('*/1 * * * *', async () => {
  console.log('Running retry jobs...');
  await runRetryJobs();
});

const gracefulShutdown = async () => {
  console.log('Shutting down cron jobs...');
  pendingJobCron.stop();
  retryJobCron.stop();
  await prisma.$disconnect();
  process.exit(0);
};

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);
