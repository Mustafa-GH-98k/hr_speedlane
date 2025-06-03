import { writePrisma } from '@/prisma';
import { Prisma } from '@prisma/client';

const todos = [
  {
    title: 'Todo 1',
    description: 'Description 1',
    createdById: 1,
  },
  {
    title: 'Todo 2',
    description: 'Description 2',
    createdById: 1,
  },
  {
    title: 'Todo 3',
    description: 'Description 3',
    createdById: 1,
  },
  {
    title: 'Todo 4',
    description: 'Description 4',
    createdById: 1,
  },
  {
    title: 'Todo 5',
    description: 'Description 5',
    createdById: 1,
    assignedToId: 1,
  },
  {
    title: 'Todo 6',
    description: 'Description 5',
    createdById: 5,
    assignedToId: 20,
  },
];

export const seedTodos = async () => {
  await writePrisma.$transaction(async (prisma: Prisma.TransactionClient) => {
    await Promise.all(
      todos.map((todo) =>
        prisma.todo.create({
          data: {
            ...todo,
          },
        }),
      ),
    );
  });
};
