FROM node:23-alpine3.20

WORKDIR /usr/src/app

COPY package.json package-lock.json ./

COPY packages/db-api/. packages/db-api/.

RUN npm install

WORKDIR /usr/src/app/packages/db-api

##########
# SETUP PRISMA
##########
RUN chmod +x ./wait-for-postgres.sh

RUN apk update && \
  apk add postgresql-client && \
  apk add dos2unix && \
  dos2unix ./wait-for-postgres.sh
########
# END OF SETUP PRISMA
########

RUN npm run build

EXPOSE 5000

CMD sh ./wait-for-postgres.sh && npm run dev

