import { Router } from 'express';
import { getAppointments, addClinicalNote, addPrescription } from '../controllers/doctor.controller';
import { authenticate, requireRole } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate, requireRole(['DOCTOR']));

router.get('/appointments', getAppointments);
router.post('/appointments/:id/notes', addClinicalNote);
router.post('/appointments/:id/prescription', addPrescription);

export default router;
