import mongoose, { Schema, Document } from 'mongoose';
import { ITranscription } from '../types/transcription.types';

export interface ITranscriptionDocument extends Omit<ITranscription, '_id'>, Document {}

const TranscriptionSchema: Schema = new Schema(
  {
    audioUrl: {
      type: String,
      required: [true, 'Audio URL is required'],
      trim: true,
    },
    transcription: {
      type: String,
      required: [true, 'Transcription is required'],
      trim: true,
    },
    source: {
      type: String,
      enum: ['default', 'azure'],
      default: 'default',
    },
  },
  {
    timestamps: true,
  }
);

TranscriptionSchema.index({ createdAt: -1 });

export const Transcription = mongoose.model<ITranscriptionDocument>(
  'Transcription',
  TranscriptionSchema
);

