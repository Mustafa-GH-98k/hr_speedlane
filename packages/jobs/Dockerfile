# Use an official Node.js runtime as a parent image
FROM node:23-alpine3.20

# Set the working directory in the container
WORKDIR /usr/src/app

# Copy entrypoint script from monorepo root
COPY ../../docker-entrypoint.sh /usr/src/app/docker-entrypoint.sh
RUN chmod +x /usr/src/app/docker-entrypoint.sh

# Copy root package files
COPY package.json package-lock.json ./

# Copy jobs package file for workspace
COPY packages/jobs/package.json packages/jobs/
# Copy lib package file for workspace
COPY packages/lib/package.json packages/lib/

# Install dependencies (using npm workspaces)
RUN npm install

# Now copy the actual source code
COPY packages/lib/. packages/lib/.
COPY packages/jobs/. packages/jobs/.

# Build lib package first
RUN npm run build -w @alexihr/lib

# Set working directory to jobs
WORKDIR /usr/src/app/packages/jobs

# Wait for DB
RUN chmod +x ./wait-for-postgres.sh

# Install PostgreSQL client
RUN apk update && apk add postgresql-client

# Convert wait-for-postgres.sh to Unix format
RUN apk add dos2unix && dos2unix ./wait-for-postgres.sh

# Setup Prisma
RUN npx prisma generate

# Build TypeScript code (assuming you have TypeScript as a dev dependency)
RUN npm run build

# Command to run the application
ENTRYPOINT ["/usr/src/app/docker-entrypoint.sh"]
CMD ["sh", "-c", "./wait-for-postgres.sh && npm run dev"]
