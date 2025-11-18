export interface ITranscription {
  _id?: string;
  audioUrl: string;
  transcription: string;
  source?: 'default' | 'azure';
  createdAt?: Date;
}

export interface TranscriptionResponse {
  _id: string;
}

