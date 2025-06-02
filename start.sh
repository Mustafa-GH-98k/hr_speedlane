npm install
cp packages/db-api/schema.prisma packages/jobs/
DOCKER_BUILDKIT=1 docker compose up --build -d
