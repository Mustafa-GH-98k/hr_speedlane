# Use an official Node.js runtime as a parent image
FROM node:23-alpine3.20

# Set the working directory in the container
WORKDIR /usr/src/app

# Copy entrypoint script from monorepo root
COPY ../../docker-entrypoint.sh /usr/src/app/docker-entrypoint.sh
RUN chmod +x /usr/src/app/docker-entrypoint.sh

# Copy root and workspace package files for dependency installation
COPY package.json package-lock.json ./
COPY packages/db-api/package.json packages/db-api/
COPY packages/lib/package.json packages/lib/

# Install dependencies (using npm workspaces)
RUN npm install

# Now copy the actual source code
COPY packages/lib/. packages/lib/.
COPY packages/db-api/. packages/db-api/.

# Build lib package first
RUN npm run build -w @alexihr/lib

# Set working directory to db-api
WORKDIR /usr/src/app/packages/db-api

RUN chmod +x ./wait-for-postgres.sh

RUN apk update && \
    apk add postgresql-client && \
    apk add dos2unix && \
    dos2unix ./wait-for-postgres.sh

# Setup Prisma before building TypeScript code 
RUN npx prisma generate

# Build TypeScript code (assuming you have TypeScript as a dev dependency)
RUN npm run build

# Expose the port on which the app runs
EXPOSE 5000

ENTRYPOINT ["/usr/src/app/docker-entrypoint.sh"]
CMD ["sh", "-c", "./wait-for-postgres.sh && npm run dev"]
