import { Router } from 'express';
import { getDoctors, getDoctorSlots, holdSlot, bookAppointment, getMyAppointments } from '../controllers/patient.controller';
import { authenticate, requireRole } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate, requireRole(['PATIENT']));

router.get('/doctors', getDoctors);
router.get('/doctors/:id/slots', getDoctorSlots);
router.post('/appointments/hold', holdSlot);
router.post('/appointments', bookAppointment);
router.get('/appointments', getMyAppointments);

export default router;
