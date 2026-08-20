import { Router } from 'express';
import { generatePreVisitSummary, generatePostVisitSummary } from '../controllers/ai.controller';

const router = Router();

// Internal endpoints, usually authenticated by microservice token or similar, 
// for simplicity we will leave them unprotected for background triggers or protect them with a secret key
router.post('/pre-visit-summary', generatePreVisitSummary);
router.post('/post-visit-summary', generatePostVisitSummary);

export default router;
