import { Router } from 'express';
import { TranscriptionController } from '../../controllers/transcription.controller';

const router = Router();
const transcriptionController = new TranscriptionController();

/**
 * @swagger
 * /api/v1/transcription:
 *   post:
 *     summary: Create a new transcription
 *     tags: [Transcription]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - audioUrl
 *             properties:
 *               audioUrl:
 *                 type: string
 *                 example: "https://example.com/sample.mp3"
 *     responses:
 *       201:
 *         description: Transcription created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
/**
 * @swagger
 * /api/v1/transcription/recent:
 *   get:
 *     summary: Get transcriptions from the last N days
 *     tags: [Transcription]
 *     parameters:
 *       - in: query
 *         name: days
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 365
 *           default: 30
 *         description: Number of days to look back
 *     responses:
 *       200:
 *         description: Transcriptions retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Transcription'
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.get('/recent', (req, res, next) => {
  transcriptionController.getTranscriptions(req, res, next).catch(next);
});

router.post('/', (req, res, next) => {
  transcriptionController.createTranscription(req, res, next).catch(next);
});

/**
 * @swagger
 * /api/v1/transcription/azure-transcription:
 *   post:
 *     summary: Create a transcription using Azure Speech-to-Text
 *     tags: [Transcription]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - audioUrl
 *             properties:
 *               audioUrl:
 *                 type: string
 *                 example: "https://example.com/sample.mp3"
 *               language:
 *                 type: string
 *                 default: "en-US"
 *                 example: "en-US"
 *     responses:
 *       201:
 *         description: Azure transcription created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.post('/azure-transcription', (req, res, next) => {
  transcriptionController.createAzureTranscription(req, res, next).catch(next);
});

export default router;

