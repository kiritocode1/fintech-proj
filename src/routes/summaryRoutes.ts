import { Router } from 'express';
import * as SummaryController from '../controllers/SummaryController';

const router = Router();

router.get('/', SummaryController.getSummary);

export default router;

