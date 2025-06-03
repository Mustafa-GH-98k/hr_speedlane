import { PrismaClient } from '@prisma/client';

// https://github.com/prisma/prisma/issues/2443

const {
  POSTGRES_DB,
  DB_HOST,
  DB_PORT,
  READ_USER,
  READ_PASSWORD,
  WRITE_USER,
  WRITE_PASSWORD,
  ADMIN_USER,
  ADMIN_PASSWORD,
  JOBS_USER,
  JOBS_PASSWORD,
} = process.env;

const DATABASE_URL_READ = `postgresql://${READ_USER}:${READ_PASSWORD}@${DB_HOST}:${DB_PORT}/${POSTGRES_DB}?schema=public`;
const DATABASE_URL_WRITE = `postgresql://${WRITE_USER}:${WRITE_PASSWORD}@${DB_HOST}:${DB_PORT}/${POSTGRES_DB}?schema=public`;
const DATABASE_URL_ADMIN = `postgresql://${ADMIN_USER}:${ADMIN_PASSWORD}@${DB_HOST}:${DB_PORT}/${POSTGRES_DB}?schema=private`;
const DATABASE_URL_JOBS = `postgresql://${JOBS_USER}:${JOBS_PASSWORD}@${DB_HOST}:${DB_PORT}/${POSTGRES_DB}?schema=jobs`;

// has read access to the public schema
export const readPrisma = new PrismaClient({
  datasources: { db: { url: DATABASE_URL_READ } },
});

// has full access to the public schema
export const writePrisma = new PrismaClient({
  datasources: { db: { url: DATABASE_URL_WRITE } },
});

// has full access to the private schema
export const adminPrisma = new PrismaClient({
  datasources: { db: { url: DATABASE_URL_ADMIN } },
});

// has full access to the jobs schema
export const jobsPrisma = new PrismaClient({
  datasources: { db: { url: DATABASE_URL_JOBS } },
});
