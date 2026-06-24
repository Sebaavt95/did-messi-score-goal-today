import { ZodError } from 'zod';

/**
 * Centralized error handler for Hono.
 * Register via app.onError(errorHandler).
 */
export function errorHandler(err, c) {
  if (err instanceof ZodError) {
    return c.json(
      {
        error: 'Validation error',
        details: err.flatten().fieldErrors,
      },
      400
    );
  }

  console.error('[error]', err);

  const status = err.status ?? 500;
  const message = err.message ?? 'Internal server error';

  return c.json({ error: message }, status);
}

/**
 * 404 handler for unmatched routes.
 * Register via app.notFound(notFoundHandler).
 */
export function notFoundHandler(c) {
  return c.json({ error: 'Not found' }, 404);
}
