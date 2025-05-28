cd ./packages/db-api
npm run test:db:reset
npm run test:db:migrate
cd ../..
docker compose restart test-db-api
cd ./packages/db-api
npm run test:db:seed
cd ../..
