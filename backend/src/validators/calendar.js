import { z } from 'zod';

const currentYear = new Date().getFullYear();

export const calendarQuerySchema = z.object({
  year: z
    .string()
    .regex(/^\d{4}$/, 'year must be a 4-digit number')
    .transform(Number)
    .refine((y) => y >= 1970 && y <= currentYear, {
      message: `year must be between 1970 and ${currentYear}`,
    }),
});
