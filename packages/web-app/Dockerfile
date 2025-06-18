# Stage 1: Build the Next.js application
FROM node:23-alpine3.20 AS build

WORKDIR /usr/src/app

# Copy entrypoint script from monorepo root
COPY ../../docker-entrypoint.sh /usr/src/app/docker-entrypoint.sh
RUN chmod +x /usr/src/app/docker-entrypoint.sh

# Copy root package files
COPY package.json package-lock.json ./

# Copy web-app package file for workspace
COPY packages/web-app/package.json packages/web-app/
# Copy lib package file for workspace
COPY packages/lib/package.json packages/lib/

# Install dependencies (using npm workspaces)
RUN npm install

# Now copy the actual source code
COPY packages/lib/. packages/lib/.
COPY packages/web-app/. packages/web-app/.

# Build lib package first
RUN npm run build -w @alexihr/lib

WORKDIR /usr/src/app/packages/web-app

# Build the Next.js application
RUN npm run build

# Expose the port on which the app runs (usually 3000 for Next.js)
EXPOSE 3000

# Command to run the application
ENTRYPOINT ["/usr/src/app/docker-entrypoint.sh"]
CMD ["npm", "run", "dev"]
