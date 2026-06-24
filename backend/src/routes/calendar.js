import { Hono } from 'hono';
import { calendarQuerySchema } from '../validators/calendar.js';
import { getCalendarDates } from '../services/goals.js';

const router = new Hono();

router.get('/', async (c) => {
  const parsed = calendarQuerySchema.safeParse({ year: c.req.query('year') });

  if (!parsed.success) {
    return c.json(
      { error: 'Validation error', details: parsed.error.flatten().fieldErrors },
      400
    );
  }

  const result = await getCalendarDates(parsed.data.year);
  return c.json(result);
});

export default router;
