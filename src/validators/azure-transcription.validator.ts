import { z } from 'zod';

export const azureTranscriptionRequestSchema = z.object({
  audioUrl: z
    .string({ required_error: 'audioUrl is required' })
    .url('Invalid URL format')
    .min(1, 'Audio URL cannot be empty'),
  language: z
    .string()
    .optional()
    .default('en-US')
    .refine(
      (lang) => /^[a-z]{2}-[A-Z]{2}$/.test(lang),
      'Language must be in format like en-US, fr-FR'
    ),
});

export type AzureTranscriptionRequest = z.infer<typeof azureTranscriptionRequestSchema>;

