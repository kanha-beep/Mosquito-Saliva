import { Router } from 'express';
import Score from '../models/Score.js';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const score = await Score.create({ kills: Number(req.body.kills), device: req.body.device });
    res.status(201).json(score);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.get('/top', async (_req, res) => {
  const scores = await Score.find().sort({ kills: -1, createdAt: 1 }).limit(10).lean();
  res.json(scores);
});

export default router;
