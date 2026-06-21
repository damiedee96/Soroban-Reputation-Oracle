import { Router, Request, Response } from 'express';
import { BadgeService } from '../services/BadgeService';

export const badgeRouter = Router();
const badgeService = new BadgeService();

// GET /api/v1/badges/:address
badgeRouter.get('/:address', async (req: Request, res: Response) => {
  const { address } = req.params;

  try {
    const badges = await badgeService.getBadges(address);
    return res.json({ data: badges });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch badges' });
  }
});
