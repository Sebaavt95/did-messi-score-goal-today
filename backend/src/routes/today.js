import { Hono } from 'hono';
import { getGoalsForToday } from '../services/goals.js';

const router = new Hono();

router.get('/', async (c) => {
  const dateParam = c.req.query('date'); // optional MM-DD from calendar page
  const monthDay = dateParam ?? (() => {
    const now = new Date();
    const month = String(now.getUTCMonth() + 1).padStart(2, '0');
    const day = String(now.getUTCDate()).padStart(2, '0');
    return `${month}-${day}`;
  })();

  const result = await getGoalsForToday(monthDay);
  return c.json(result);
});

export default router;
