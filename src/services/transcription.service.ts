import { Transcription } from '../models/Transcription.model';
import { ITranscription } from '../types/transcription.types';
import { TranscriptionRequest } from '../validators/transcription.validator';

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 1000;
const DEFAULT_DAYS = 30;

const delay = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

const downloadAudio = async (audioUrl: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (!audioUrl || audioUrl.trim() === '') {
        reject(new Error('Invalid audio URL'));
      } else {
        resolve();
      }
    }, 100);
  });
};

const downloadAudioWithRetry = async (
  audioUrl: string,
  maxRetries: number = MAX_RETRIES
): Promise<void> => {
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      await downloadAudio(audioUrl);
      return;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Download failed');
      if (attempt < maxRetries) {
        await delay(RETRY_DELAY_MS * attempt);
      }
    }
  }

  throw lastError || new Error('Download failed after retries');
};

const transcribeAudio = async (audioUrl: string): Promise<string> => {
  await downloadAudioWithRetry(audioUrl);
  // placeholder - replace with actual transcription service
  return 'transcribed text';
};

export class TranscriptionService {
  async createTranscription(
    request: TranscriptionRequest
  ): Promise<ITranscription> {
    try {
      const transcription = await transcribeAudio(request.audioUrl);

      const transcriptionRecord = new Transcription({
        audioUrl: request.audioUrl,
        transcription,
      });

      await transcriptionRecord.save();
      const transcriptionObj = transcriptionRecord.toObject();
      return {
        ...transcriptionObj,
        _id: transcriptionObj._id.toString(),
      };
    } catch (error: any) {
      throw new Error(
        `Failed to create transcription: ${error.message || 'Unknown error'}`
      );
    }
  }

  async getTranscriptionsByDays(days: number = DEFAULT_DAYS): Promise<ITranscription[]> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);

      const transcriptions = await Transcription.find({
        createdAt: { $gte: cutoffDate },
      })
        .sort({ createdAt: -1 })
        .lean();

      return transcriptions.map((transcription) => ({
        ...transcription,
        _id: transcription._id.toString(),
      }));
    } catch (error: any) {
      throw new Error(
        `Failed to fetch transcriptions: ${error.message || 'Unknown error'}`
      );
    }
  }
}

