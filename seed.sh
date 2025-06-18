cd ./packages/db-api
npm run db:reset
npm run db:migrate
npm run test:db:reset
npm run test:db:migrate
cd ../..
docker compose exec -T db-api sh -c "rm -f /tmp/ready.signal"
docker compose exec -T test-db-api sh -c "rm -f /tmp/ready.signal"
docker compose restart db-api
docker compose restart test-db-api

echo "Waiting for db-api and test-db-api to signal readiness..."
while ! docker compose exec -T db-api sh -c "[ -f /tmp/ready.signal ]"; do
  sleep 1
  echo "Still waiting for signal from db-api..."
done

while ! docker compose exec -T test-db-api sh -c "[ -f /tmp/ready.signal ]"; do
  sleep 1
  echo "Still waiting for signal from test-db-api..."
done
echo "Signals received. Proceeding..."

cd ./packages/db-api
npm run db:seed
npm run test:db:seed
cd ../jobs
sh ./sync-types.sh
npm run db:seed
cd ../..
