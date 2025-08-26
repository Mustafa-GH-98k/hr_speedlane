# Team
**Members** : Mustafa Ghalayini

**Module** : Authentication & Onboarding

# Project overview

This project tackles the implementation of Authentication & Onboarding module

The features implemented are: 
- Login with magic link
- Login with Auth providers + silent account creation for new users
- Register
- User Onboarding
- Refresh token functionality
- Company details + Role based company details editing (extended to settings module)
- Password OTP (scrapped and replaced in favor for the company details to showcase role based functionality)
- Jobs (print the message sent by the Jobs in the Jobs `handleLoginEmail` service)

# Usage instructions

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

- Append and adjust the following values to `.env`
```
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_CALLBACK_URL=/api/v1/auth/google/callback

AUTH0_DOMAIN=your_domain
AUTH0_CLIENT_ID=your_client_id
AUTH0_CLIENT_SECRET=your_client_secret
AUTH0_CALLBACK_URL=/api/v1/auth/auth0/callback

SESSION_SECRET=your_session_secret

FRONTEND_ORIGIN=http://localhost:3000
```

- Reach out to an admin to get the values of SENDGRID_API_KEY and SENDGRID_LOGIN_TEMPLATE

- Run `npm start` to create the images & containers & start them

- To stop the containers when finished run `docker compose stop` , `docker compose start` to restart them and run the app again 

- Starting all the containers is a prequesis for running anything described in this section as most scripts are docker dependent 

## Migrations

We use Prisma for managing the Database.

Apply the existing migrations :
- Navigate to `db-api` directory
- Run `npm run db:migrate`
- Run `npm run test:db:migrate`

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

To interact with the app you can :
- See the seeded data in the database directly 
- For hashed auth data like passwords you can see pre-created users in the `users.ts` scripts under `packages/db-api/src/seed/`


## Backend

Access the backend through :

- Node and Express API: http://localhost:5000/

- Swagger API Docs: http://localhost:5000/api/v1/docs/

### Testing

Run: `npm run test db-api`


## Jobs

Service that executes jobs asynchronously.

Important: make sure to have db prisma types synced by executing the following inside `jobs`:

```
sh sync-types.sh
```

# Frontend :

Access the frontend at: http://localhost:3000/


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
