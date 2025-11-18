import { WebSocket } from "ws";
import { StreamingSession } from "../models/StreamingSession.model";
import {
  TranscriptionEvent,
  AudioChunkMessage,
} from "../types/websocket.types";

const MOCK_PARTIAL_TEXTS = [
  "Hello",
  "Hello world",
  "Hello world, this",
  "Hello world, this is",
  "Hello world, this is a",
  "Hello world, this is a test",
  "Hello world, this is a test transcription",
];

let sessionCounter = 0;

const generateSessionId = (): string => {
  return `session_${Date.now()}_${++sessionCounter}`;
};

const simulateTranscription = (chunkIndex: number): string => {
  const index = Math.min(chunkIndex, MOCK_PARTIAL_TEXTS.length - 1);
  return (
    MOCK_PARTIAL_TEXTS[index] ||
    MOCK_PARTIAL_TEXTS[MOCK_PARTIAL_TEXTS.length - 1]
  );
};

export class WebSocketTranscriptionService {
  private sessions: Map<string, { session: any; chunkCount: number }> =
    new Map();

  async handleConnection(ws: WebSocket): Promise<void> {
    const sessionId = generateSessionId();
    const language = "en-US";

    try {
      const session = new StreamingSession({
        sessionId,
        startTime: new Date(),
        language,
        totalChunks: 0,
      });
      await session.save();

      this.sessions.set(sessionId, { session, chunkCount: 0 });

      ws.send(
        JSON.stringify({
          type: "connected",
          sessionId,
          message: "WebSocket connection established",
        })
      );

      ws.on("message", async (data: Buffer) => {
        try {
          const message: AudioChunkMessage = JSON.parse(data.toString());
          await this.handleAudioChunk(ws, sessionId, message);
        } catch (error: any) {
          ws.send(
            JSON.stringify({
              type: "error",
              message: error.message || "Failed to process audio chunk",
            })
          );
        }
      });

      ws.on("close", async () => {
        await this.handleSessionEnd(sessionId);
      });

      ws.on("error", async (error) => {
        console.error("WebSocket error:", error);
        await this.handleSessionEnd(sessionId);
      });
    } catch (error: any) {
      ws.send(
        JSON.stringify({
          type: "error",
          message: `Failed to initialize session: ${error.message}`,
        })
      );
    }
  }

  private async handleAudioChunk(
    ws: WebSocket,
    sessionId: string,
    _message: AudioChunkMessage
  ): Promise<void> {
    const sessionData = this.sessions.get(sessionId);
    if (!sessionData) {
      ws.send(
        JSON.stringify({
          type: "error",
          message: "Session not found",
        })
      );
      return;
    }

    sessionData.chunkCount++;

    const partialText = simulateTranscription(sessionData.chunkCount);

    const partialEvent: TranscriptionEvent = {
      type: "partial",
      text: partialText,
      sessionId,
      timestamp: new Date().toISOString(),
    };

    ws.send(JSON.stringify(partialEvent));

    try {
      await StreamingSession.updateOne(
        { sessionId },
        {
          $inc: { totalChunks: 1 },
          $set: { finalTranscription: partialText },
        }
      );
    } catch (error) {
      console.error("Failed to update session:", error);
    }
  }

  private async handleSessionEnd(sessionId: string): Promise<void> {
    const sessionData = this.sessions.get(sessionId);
    if (!sessionData) return;

    try {
      const finalText = simulateTranscription(sessionData.chunkCount);
      await StreamingSession.updateOne(
        { sessionId },
        {
          endTime: new Date(),
          finalTranscription: finalText,
        }
      );

      this.sessions.delete(sessionId);
    } catch (error) {
      console.error("Failed to finalize session:", error);
    }
  }
}
