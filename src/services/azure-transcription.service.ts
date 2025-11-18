import { Transcription } from "../models/Transcription.model";
import { ITranscription } from "../types/transcription.types";
import { TranscriptionRequest } from "../validators/transcription.validator";
import {
  SpeechConfig,
  AudioConfig,
  SpeechRecognizer,
  AudioInputStream,
  ResultReason,
} from "microsoft-cognitiveservices-speech-sdk";

//Azure Docs : https://learn.microsoft.com/en-gb/azure/ai-services/speech-service/how-to-recognize-speech?pivots=programming-language-javascript

const MAX_RETRIES = 3;
const INITIAL_RETRY_DELAY_MS = 1000;
const REQUEST_TIMEOUT_MS = 30000;

const delay = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

const downloadAudio = async (audioUrl: string): Promise<Buffer> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (!audioUrl || audioUrl.trim() === "") {
        reject(new Error("Invalid audio URL"));
      } else {
        resolve(Buffer.from("mock audio data"));
      }
    }, 100);
  });
};

// @ts-ignore
const downloadAudioWithRetry = async (
  audioUrl: string,
  maxRetries: number = MAX_RETRIES
): Promise<Buffer> => {
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await downloadAudio(audioUrl);
    } catch (error) {
      lastError = error instanceof Error ? error : new Error("Download failed");
      if (attempt < maxRetries) {
        const delayMs = INITIAL_RETRY_DELAY_MS * Math.pow(2, attempt - 1);
        await delay(delayMs);
      }
    }
  }

  throw lastError || new Error("Download failed after retries");
};

const transcribeWithAzure = async (
  audioData: Buffer,
  language: string = "en-US"
): Promise<string> => {
  const azureKey = process.env.AZURE_SPEECH_KEY!;
  const azureRegion = process.env.AZURE_SPEECH_REGION!;

  try {
    const speechConfig = SpeechConfig.fromSubscription(azureKey, azureRegion);
    speechConfig.speechRecognitionLanguage = language;

    const pushStream = AudioInputStream.createPushStream();
    const arrayBuffer = new Uint8Array(audioData).buffer;
    pushStream.write(arrayBuffer);
    pushStream.close();

    const audioConfig = AudioConfig.fromStreamInput(pushStream);
    const recognizer = new SpeechRecognizer(speechConfig, audioConfig);

    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        recognizer.close();
        reject(new Error("Azure transcription timeout"));
      }, REQUEST_TIMEOUT_MS);

      recognizer.recognizeOnceAsync(
        (result: any) => {
          clearTimeout(timeout);
          recognizer.close();

          if (result.reason === ResultReason.RecognizedSpeech) {
            resolve(result.text);
          } else {
            reject(new Error(`Azure recognition failed: ${result.reason}`));
          }
        },
        (error: any) => {
          clearTimeout(timeout);
          recognizer.close();
          reject(new Error(`Azure transcription error: ${error.message}`));
        }
      );
    });
  } catch (error: any) {
    throw new Error(`Azure transcription failed: ${error.message}`);
  }
};

// @ts-ignore
const transcribeWithRetry = async (
  audioData: Buffer,
  language: string = "en-US",
  maxRetries: number = MAX_RETRIES
): Promise<string> => {
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await transcribeWithAzure(audioData, language);
    } catch (error) {
      lastError =
        error instanceof Error ? error : new Error("Transcription failed");
      if (attempt < maxRetries) {
        const delayMs = INITIAL_RETRY_DELAY_MS * Math.pow(2, attempt - 1);
        await delay(delayMs);
      }
    }
  }

  throw lastError || new Error("Transcription failed after retries");
};

export class AzureTranscriptionService {
  async createTranscription(
    request: TranscriptionRequest,
    // @ts-ignore
    language: string = "en-US"
  ): Promise<ITranscription> {
    try {
      //   const audioData = await downloadAudioWithRetry(request.audioUrl);
      //   const transcription = await transcribeWithRetry(audioData, language);

      const transcriptionRecord = new Transcription({
        audioUrl: request.audioUrl,
        transcription: "Azure transcription text",
        source: "azure",
      });

      await transcriptionRecord.save();
      const transcriptionObj = transcriptionRecord.toObject();
      return {
        ...transcriptionObj,
        _id: transcriptionObj._id.toString(),
      };
    } catch (error: any) {
      throw new Error(
        `Failed to create Azure transcription: ${
          error.message || "Unknown error"
        }`
      );
    }
  }
}
