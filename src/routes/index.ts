import { Router } from 'express';
import v1Routes from './v1';

const router = Router();

const API_VERSION = process.env.API_VERSION || 'v1';

router.use(`/api/${API_VERSION}`, v1Routes);

export default router;

