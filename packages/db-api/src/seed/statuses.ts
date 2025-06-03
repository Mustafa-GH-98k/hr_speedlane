import { writePrisma } from '@/prisma';

const statusLocations = [
  { statusId: 1, locationId: 1 },
  { statusId: 2, locationId: 1 },
  { statusId: 3, locationId: 1 },
  { statusId: 4, locationId: 1 },
  { statusId: 5, locationId: 1 },
  { statusId: 6, locationId: 1 },
  { statusId: 7, locationId: 1 },
  { statusId: 8, locationId: 1 },
  { statusId: 9, locationId: 1 },
  { statusId: 1, locationId: 2 },
  { statusId: 2, locationId: 2 },
  { statusId: 3, locationId: 2 },
  { statusId: 4, locationId: 2 },
  { statusId: 5, locationId: 2 },
  { statusId: 6, locationId: 2 },
  { statusId: 7, locationId: 2 },
  { statusId: 8, locationId: 2 },
  { statusId: 9, locationId: 2 },
  { statusId: 1, locationId: 3 },
  { statusId: 2, locationId: 3 },
  { statusId: 3, locationId: 3 },
  { statusId: 4, locationId: 3 },
  { statusId: 5, locationId: 3 },
  { statusId: 6, locationId: 3 },
  { statusId: 7, locationId: 3 },
  { statusId: 8, locationId: 3 },
  { statusId: 9, locationId: 3 },
];

export const seedStatuses = async () => {
  await writePrisma.status.create({
    data: {
      name: 'Out Of Office',
      description:
        'Use this status when you are out of the office for less than 2h 30m, e.g. fixing your car, doctor visit, etc.',
    },
  });

  await writePrisma.status.create({
    data: {
      name: 'Remote 🏡👨‍💻',
      description:
        'Use this status when you are working from an unusual location / not at home.',
    },
  });

  await writePrisma.status.create({
    data: {
      name: 'Sick 🥴',
    },
  });

  await writePrisma.status.create({
    data: {
      name: 'Vacation 🏖️',
    },
  });

  await writePrisma.status.create({
    data: {
      name: 'Bereavement',
      description: 'All employees are entitled to 3 bereavement days per year.',
    },
  });

  await writePrisma.status.create({
    data: {
      name: 'Marriage Leave 💍',
      description: 'All employees are entitled to 5 marriage leaves per year.',
    },
  });

  await writePrisma.status.create({
    data: {
      name: 'Professional Development 📙',
      description:
        'All employees are entitled to 2 professional development days per year.',
    },
  });

  await writePrisma.status.create({
    data: {
      name: 'Parental Leave 👶',
      description:
        'Primary care givers are entitled to 3 months parental leave / Secondary care givers are entitled to 20 days parental leave.',
    },
  });

  await writePrisma.status.create({
    data: {
      name: 'PTO Perks 🎁',
    },
  });

  statusLocations.forEach(async (statusLocation) => {
    await writePrisma.statusLocation.create({
      data: {
        ...statusLocation,
      },
    });
  });
};
