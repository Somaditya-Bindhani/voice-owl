import { Router } from 'express';
import transcriptionRoutes from './transcription.routes';

const router = Router();

router.use('/transcription', transcriptionRoutes);

export default router;

