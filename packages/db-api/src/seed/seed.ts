import { COMPANY_ID } from '@/constants';
import { readPrisma, writePrisma } from '@/prisma';
import { seedCalendarStatuses } from '@/seed/calendarStatuses';
import { seedDaysOff } from '@/seed/daysOff';
import { seedDepartments } from '@/seed/departments';
import { seedGroups } from '@/seed/groups';
import { seedLocations } from '@/seed/locations';
import { seedProfiles } from '@/seed/profiles';
import { seedStatuses } from '@/seed/statuses';
import { seedTeams } from '@/seed/teams';
import { seedTodoLists } from '@/seed/todoLists';
import { seedTodos } from '@/seed/todos';
import { seedUsers } from '@/seed/users';
import { seedWorkSettings } from '@/seed/workSettings';
import { CompanyIndustry, CompanyNeed, CompanySize } from '@prisma/client';

const main = async () => {
  const company = await readPrisma.company.findMany({
    where: {
      id: COMPANY_ID,
    },
  });
  if (company.length !== 0) {
    console.log('Database is not empty, please reset your database to seed!');
    return;
  }

  await writePrisma.company.createMany({
    data: [
      {
        name: 'AlexiHr',
        industry: CompanyIndustry.SOFTWARE,
        size: CompanySize.ONE_TO_TEN,
        selectedNeed: CompanyNeed.ONLINE_TIME_TRACKING,
        subDomain: 'alexihr',
      },
      {
        name: 'Test Company',
        industry: CompanyIndustry.SOFTWARE,
        size: CompanySize.FIVE_HUNDRED_PLUS,
        selectedNeed: CompanyNeed.ONLINE_TIME_TRACKING,
        subDomain: 'testcompany',
      },
    ],
  });

  await seedWorkSettings();
  await seedLocations();
  await seedDepartments();
  await seedTeams();
  await seedGroups();
  await seedStatuses();
  await seedUsers();
  await seedProfiles();
  await seedDaysOff();
  await seedCalendarStatuses();
  await seedTodoLists();
  await seedTodos();

  console.log('Database seeded successfully!');

  process.exit();
};

main();
