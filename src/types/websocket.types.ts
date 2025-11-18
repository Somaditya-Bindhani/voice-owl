export interface AudioChunkMessage {
  type: 'audio_chunk';
  chunk: string;
  sessionId?: string;
  language?: string;
}

export interface TranscriptionEvent {
  type: 'partial' | 'final';
  text: string;
  sessionId?: string;
  timestamp?: string;
}

export interface SessionMetadata {
  sessionId: string;
  startTime: Date;
  endTime?: Date;
  language?: string;
  totalChunks?: number;
  finalTranscription?: string;
}

