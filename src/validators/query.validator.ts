import { z } from 'zod';

export const daysQuerySchema = z.object({
  days: z
    .string()
    .optional()
    .transform((val) => {
      if (!val) return undefined;
      const num = parseInt(val, 10);
      return isNaN(num) ? undefined : num;
    })
    .pipe(
      z
        .number()
        .int('Must be an integer')
        .positive('Must be positive')
        .max(365, 'Cannot exceed 365 days')
        .optional()
    ),
});

export type DaysQuery = z.infer<typeof daysQuerySchema>;

