import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { Server } from 'http';
import { checkPortInUse } from './helpers';
import YAML from 'yamljs';
import swaggerUi from 'swagger-ui-express';
import locationRouter from './routes/locationRoutes';
import companyRouter from './routes/companyRoutes';
import userAuthRouter from './routes/userAuthRoutes';
import userRouter from './routes/userRoutes';
import onboardingRouter from './routes/onboardingRoutes';
import { writePrisma, readPrisma, adminPrisma } from '@/prisma';
import redis from '@/redis';
import '@/passport';
import passport from 'passport';
import session from 'express-session';

export let server: Server | null = null;
const port = parseInt(process.env.PORT || '5000', 10);
export const app = express();

const startServer = async () => {
  try {
    const isPortInUse = await checkPortInUse(port);
    if (isPortInUse) {
      console.error(
        `Port ${port} is already in use. Please choose a different port.`,
      );
      await resourceManager.closeAll();
      return;
    }

    server = app.listen(port, () => {
      console.log(`Server is running on port ${port}`);
    });
  } catch (error) {
    console.error(`Failed to start server: ${error}`);
  }
};

app.use(express.json());
app.use(cookieParser());

const corsOptions = {
  origin: process.env.FRONTEND_ORIGIN!,
  credentials: true,
};
app.use(cors(corsOptions));

const swaggerDocument = YAML.load('./openapi.yaml');
app.use('/api/v1/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use(
  session({
    secret: process.env.SESSION_SECRET!,
    resave: false,
    saveUninitialized: true,
    cookie: {
      sameSite: 'lax', //TODO recheck if best option for passport
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
    },
  }),
);

app.use(passport.initialize());
app.use(passport.session());

const routers = [
  locationRouter,
  userAuthRouter,
  userRouter,
  onboardingRouter,
  companyRouter,
];

routers.forEach((router) => {
  app.use('/api/v1', router);
});

if (require.main === module) {
  startServer().catch((error) => {
    console.error(`Error starting server: ${error}`);
  });
}

export const resourceManager = {
  writePrisma,
  readPrisma,
  adminPrisma,
  redis,

  async closeAll() {
    try {
      await this.writePrisma.$disconnect();
      await this.readPrisma.$disconnect();
      await this.adminPrisma.$disconnect();
      if (this.redis.status !== 'end') {
        await this.redis.quit();
      }
    } catch (error) {
      console.error('Error closing resources:', error);
    }
  },
};

process.on('SIGINT', async () => {
  await resourceManager.closeAll();
  if (server) {
    server.close(() => {
      console.log('Process terminated');
      process.exit(0);
    });
  }
});

process.on('SIGTERM', async () => {
  await resourceManager.closeAll();
  if (server) {
    server.close(() => {
      console.log('Process terminated');
      process.exit(0);
    });
  }
});
