import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import healthRouter from './routes/health.js';
import todayRouter from './routes/today.js';
import calendarRouter from './routes/calendar.js';
import statsRouter from './routes/stats.js';
import datesRouter from './routes/dates.js';

const app = new Hono();

app.use('*', cors());

app.route('/api/health', healthRouter);
app.route('/api/today', todayRouter);
app.route('/api/calendar', calendarRouter);
app.route('/api/stats', statsRouter);
app.route('/api/dates', datesRouter);

app.onError(errorHandler);
app.notFound(notFoundHandler);

export default app;
