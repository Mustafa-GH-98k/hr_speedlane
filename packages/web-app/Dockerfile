# Stage 1: Build the Next.js application
FROM node:23-alpine3.20 AS build

WORKDIR /usr/src/app

# Copy root package files
COPY package.json package-lock.json ./

# Copy web-app package files
COPY packages/web-app/. packages/web-app/.

# Install dependencies (using npm workspaces)
RUN npm install

WORKDIR /usr/src/app/packages/web-app

# Build the Next.js application
RUN npm run build

# Expose the port on which the app runs (usually 3000 for Next.js)
EXPOSE 3000

# Command to run the application
CMD ["npm", "run", "dev"]
