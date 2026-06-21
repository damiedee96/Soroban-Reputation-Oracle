import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { ApolloServer } from 'apollo-server-express';
import dotenv from 'dotenv';
import { register } from 'prom-client';
import { logger } from './utils/logger';
import { reputationRouter } from './routes/reputation';
import { badgeRouter } from './routes/badges';
import { healthRouter } from './routes/health';
import { typeDefs } from './graphql/schema';
import { resolvers } from './graphql/resolvers';
import { setupWebSocket } from './websocket/server';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Security middleware
app.use(helmet());
app.use(cors({ origin: process.env.ALLOWED_ORIGINS?.split(',') || '*' }));
app.use(express.json({ limit: '10kb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: { error: 'Too many requests, please try again later.' },
});
app.use('/api/', limiter);

// Routes
app.use('/api/v1/reputation', reputationRouter);
app.use('/api/v1/badges', badgeRouter);
app.use('/health', healthRouter);

// Prometheus metrics endpoint
app.get('/metrics', async (_req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

// GraphQL
const apolloServer = new ApolloServer({
  typeDefs,
  resolvers,
  context: ({ req }) => ({ req }),
});

async function bootstrap() {
  await apolloServer.start();
  apolloServer.applyMiddleware({ app: app as any, path: '/graphql' });

  const server = app.listen(PORT, () => {
    logger.info(`🚀 API Gateway running on port ${PORT}`);
    logger.info(`📊 GraphQL at http://localhost:${PORT}/graphql`);
  });

  // WebSocket server
  setupWebSocket(server);
}

bootstrap().catch((err) => {
  logger.error('Failed to start server', err);
  process.exit(1);
});

export { app };
