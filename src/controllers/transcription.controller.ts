import { Request, Response, NextFunction } from "express";
import { TranscriptionService } from "../services/transcription.service";
import { AzureTranscriptionService } from "../services/azure-transcription.service";
import { transcriptionRequestSchema } from "../validators/transcription.validator";
import { azureTranscriptionRequestSchema } from "../validators/azure-transcription.validator";
import { daysQuerySchema } from "../validators/query.validator";

const transcriptionService = new TranscriptionService();
const azureTranscriptionService = new AzureTranscriptionService();

export class TranscriptionController {
  async createTranscription(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> {
    try {
      const validatedData = transcriptionRequestSchema.parse(req.body);
      const transcription = await transcriptionService.createTranscription(validatedData);

      return res.status(201).json({
        success: true,
        message: "Transcription created successfully",
        data: { _id: transcription._id! },
      });
    } catch (error) {
      return next(error);
    }
  }

  async getTranscriptions(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> {
    try {
      const queryResult = daysQuerySchema.safeParse(req.query);
      if (!queryResult.success) {
        return next(queryResult.error);
      }

      const days = queryResult.data.days;
      const transcriptions = await transcriptionService.getTranscriptionsByDays(days);

      return res.status(200).json({
        success: true,
        message: 'Transcriptions retrieved successfully',
        data: transcriptions,
      });
    } catch (error) {
      return next(error);
    }
  }

  async createAzureTranscription(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> {
    try {
      const validatedData = azureTranscriptionRequestSchema.parse(req.body);
      const transcription = await azureTranscriptionService.createTranscription(
        { audioUrl: validatedData.audioUrl },
        validatedData.language
      );

      return res.status(201).json({
        success: true,
        message: "Azure transcription created successfully",
        data: { _id: transcription._id! },
      });
    } catch (error) {
      return next(error);
    }
  }
}