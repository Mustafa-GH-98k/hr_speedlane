import prisma from './src/prisma';

const main = async () => {
  const jobs = await prisma.job.findMany({
    where: {
      id: 1,
    },
  });
  if (jobs.length !== 0) {
    console.log('Database is not empty, please reset your database to seed!');
    return;
  }

  await prisma.job.create({
    data: {
      type: 'SEND_LOGIN_EMAIL',
      priority: 500,
      status: 'CANCELED',
      email: 'alexiakl@gmail.com',
      payload: {
        token: 'your-token-here',
      },
    },
  });

  await prisma.job.create({
    data: {
      type: 'SEND_LOGIN_EMAIL',
      priority: 500,
      status: 'CANCELED',
      email: 'alexi.akl@speedlane.co',
      payload: {
        token: 'your-token-here',
      },
    },
  });

  console.log('Jobs database seeded successfully!');

  process.exit();
};

main();
