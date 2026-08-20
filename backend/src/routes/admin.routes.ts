import { Router } from 'express';
import { getStats, createDoctor, setLeave } from '../controllers/admin.controller';
import { authenticate, requireRole } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate, requireRole(['ADMIN']));

router.get('/stats', getStats);
router.post('/doctors', createDoctor);
router.post('/doctors/:id/leave', setLeave);

export default router;
