import { Hono } from 'hono';
import { getStats } from '../services/goals.js';

const router = new Hono();

router.get('/', async (c) => {
  const result = await getStats();
  return c.json(result);
});

export default router;
