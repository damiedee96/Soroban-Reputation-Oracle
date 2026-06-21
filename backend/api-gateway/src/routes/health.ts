import { Router, Request, Response } from 'express';

export const healthRouter = Router();

healthRouter.get('/', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'sro-api-gateway',
    timestamp: new Date().toISOString(),
  });
});

healthRouter.get('/ready', (_req: Request, res: Response) => {
  // TODO: check DB and Redis connectivity
  res.json({ ready: true });
});
