import { Hono } from 'hono';
import { getAllGoalDates } from '../services/goals.js';

const router = new Hono();

router.get('/', async (c) => {
  const result = await getAllGoalDates();
  return c.json(result);
});

export default router;
