import mongoose, { Schema, Document } from 'mongoose';

export interface IStreamingSession extends Document {
  sessionId: string;
  startTime: Date;
  endTime?: Date;
  language?: string;
  totalChunks: number;
  finalTranscription?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const StreamingSessionSchema: Schema = new Schema(
  {
    sessionId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    startTime: {
      type: Date,
      required: true,
    },
    endTime: {
      type: Date,
    },
    language: {
      type: String,
      default: 'en-US',
    },
    totalChunks: {
      type: Number,
      default: 0,
    },
    finalTranscription: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

StreamingSessionSchema.index({ sessionId: 1 });
StreamingSessionSchema.index({ createdAt: -1 });

export const StreamingSession = mongoose.model<IStreamingSession>(
  'StreamingSession',
  StreamingSessionSchema
);

