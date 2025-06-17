# Team
**Members** : Mustafa Ghalayini

**Module** : Authentication & Onboarding

# hr

In the root directory:

- Create `.env`, `.env.test` and `.env.jest` and then copy the contents of `.env.sample` into them
- Adjust the following values of `.env.test`

```
NODE_ENV=test
DB_API_PORT=5001
DB_HOST=test-db
DB_PORT=5432
REDIS_HOST=test-redis
REDIS_PORT=6379
DATABASE_URL=postgresql://postgres:yourpassword@test-db:5432/hrdatabase
```

- Adjust the following values of `.env.jest`

```
NODE_ENV=test
DB_API_PORT=5002
DB_HOST=0.0.0.0
DB_PORT=5433
REDIS_HOST=0.0.0.0
REDIS_PORT=6380
DATABASE_URL=postgresql://postgres:yourpassword@0.0.0.0:5433/hrdatabase
```

- Reach out to an admin to get the values of SENDGRID_API_KEY and SENDGRID_LOGIN_TEMPLATE
- Run `npm start`

## Backend

Node and Express API: http://localhost:5000/

Swagger API Docs: http://localhost:5000/api/v1/docs/

## Jobs

Service that executes jobs asynchronously.

Important: make sure to have db prisma types synced by executing the following inside `jobs`:

```
sh sync-types.sh
```

## Migrations

We use Prisma for managing the Database.

To create a new migration:

- Navigate to `db-api` directory
- Implement your DB modifications inside `schema.prisma`
- Run:

```
npm run db:migrate
```

- Make sure to [sync types](https://github.com/alexiakl/hr/blob/main/packages/jobs/sync-types.sh) if working on different services like `jobs`

PS: You can use **DBeaver** to connect to the DB

### Seeding

In the root directory run:

```
npm run seed
```

### Testing

Inside packages/db-api, run: `npm test`

## Troubleshooting

### Error: Address 5000 is in use

The error `Address 5000 is in use` is MAC specific, turn off "AirPlay Receiver" in "System Settings" > "AirDrop & Handoff" to fix.

---

### Container `hr-db-1` fails to load

Make sure to "stop" Postgres on your machine from the Postgres.app or the postgres instance running in the terminal.

---

### "Module not found" error

Try to delete the docker container & image and re-run `npm start`.

---

### Service fails to import prisma types

If a service cannot import prisma types like JobStatus or JobType, go to that service and run:

```
npx prisma generate
```
