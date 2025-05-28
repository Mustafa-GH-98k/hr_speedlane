# Use an official Node.js runtime as a parent image
FROM node:23-alpine3.20

# Set the working directory in the container
WORKDIR /usr/src/app

# Copy root package files
COPY package.json package-lock.json ./

# Copy jobs package files
COPY packages/jobs/. packages/jobs/.

# Install dependencies (using npm workspaces)
RUN npm install

# Set working directory to jobs
WORKDIR /usr/src/app/packages/jobs

##############
# SETUP PRISMA
##############
RUN chmod +x ./wait-for-postgres.sh

RUN apk update && \
    apk add postgresql-client

RUN apk add dos2unix && \
    dos2unix ./wait-for-postgres.sh
##############
# END OF SETUP PRISMA
##############

# Build TypeScript code (assuming you have TypeScript as a dev dependency)
RUN npm run build

# Command to run the application
CMD sh ./wait-for-postgres.sh && npm run dev
