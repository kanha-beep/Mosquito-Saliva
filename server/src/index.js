import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import scoresRouter from './routes/scores.js';

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(',') || '*' }));
app.use(express.json());
app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'mosquito-hunt-api' }));
app.use('/api/scores', scoresRouter);

mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mosquito_hunt')
  .then(() => app.listen(port, () => console.log(`Mosquito API listening on ${port}`)))
  .catch((error) => { console.error('MongoDB connection failed:', error.message); process.exit(1); });
