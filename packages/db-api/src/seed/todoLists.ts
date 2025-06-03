import { writePrisma } from '@/prisma';
import { Prisma } from '@prisma/client';

const todoLists = [
  {
    name: 'TodoList 1',
    description: 'Description 1',
    createdById: 1,
  },
  {
    name: 'TodoList 2',
    description: 'Description 2',
    createdById: 1,
  },
  {
    name: 'TodoList 3',
    description: 'Description 3',
    createdById: 1,
  },
  {
    name: 'TodoList 4',
    description: 'Description 4',
    createdById: 1,
  },
  {
    name: 'TodoList 5',
    description: 'Description 5',
    createdById: 1,
    assignedToId: 20,
  },
  {
    name: 'TodoList 6',
    description: 'Description 5',
    createdById: 5,
    assignedToId: 20,
  },
];

export const seedTodoLists = async () => {
  await writePrisma.$transaction(async (prisma: Prisma.TransactionClient) => {
    await Promise.all(
      todoLists.map((todoList) =>
        prisma.todoList.create({
          data: {
            ...todoList,
          },
        }),
      ),
    );
  });
};
