import { z } from 'zod';

export const transcriptionRequestSchema = z.object({
  audioUrl: z
    .string({ required_error: 'audioUrl is required' })
    .url('Invalid URL format')
    .min(1, 'Audio URL cannot be empty'),
});

export type TranscriptionRequest = z.infer<typeof transcriptionRequestSchema>;

