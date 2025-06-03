# Use an official Node.js runtime as a parent image
FROM node:23-alpine3.20

# Set the working directory in the container
WORKDIR /usr/src/app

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

# Build TypeScript code (assuming you have TypeScript as a dev dependency)
RUN npx prisma generate
RUN npm run build

# Command to run the application
CMD sh ./wait-for-postgres.sh && npm run dev
