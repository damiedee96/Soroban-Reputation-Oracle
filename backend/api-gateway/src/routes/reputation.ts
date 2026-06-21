import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { ReputationService } from '../services/ReputationService';

export const reputationRouter = Router();
const reputationService = new ReputationService();

// GET /api/v1/reputation/:address
reputationRouter.get('/:address', async (req: Request, res: Response) => {
  const { address } = req.params;

  try {
    const score = await reputationService.getScore(address);
    if (!score) {
      return res.status(404).json({ error: 'Reputation profile not found' });
    }
    return res.json({ data: score });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch reputation score' });
  }
});

// GET /api/v1/reputation/:address/history
reputationRouter.get('/:address/history', async (req: Request, res: Response) => {
  const { address } = req.params;
  const { limit = '20', offset = '0' } = req.query;

  try {
    const history = await reputationService.getScoreHistory(address, {
      limit: Number(limit),
      offset: Number(offset),
    });
    return res.json({ data: history });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch reputation history' });
  }
});

// POST /api/v1/reputation/query (batch query)
const BatchQuerySchema = z.object({
  addresses: z.array(z.string()).min(1).max(50),
});

reputationRouter.post('/query/batch', async (req: Request, res: Response) => {
  const parsed = BatchQuerySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }

  try {
    const scores = await reputationService.batchGetScores(parsed.data.addresses);
    return res.json({ data: scores });
  } catch (error) {
    return res.status(500).json({ error: 'Batch query failed' });
  }
});
