import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { AppointmentService } from '../services/appointment.service';
import { NotificationService } from '../services/notification.service';
import { CalendarService } from '../services/calendar.service';

export const getDoctors = async (req: Request, res: Response) => {
  try {
    const doctors = await prisma.doctorProfile.findMany({
      include: { user: { select: { name: true, email: true } } }
    });
    res.json(doctors);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getDoctorSlots = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { date } = req.query; // YYYY-MM-DD
    
    if (!date) return res.status(400).json({ error: "Date is required" });

    const slots = await AppointmentService.getAvailableSlots(id, date as string);
    res.json(slots);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const holdSlot = async (req: Request, res: Response) => {
  try {
    const { doctorId, startTime } = req.body;
    const hold = await AppointmentService.holdSlot(doctorId, new Date(startTime));
    res.json(hold);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const bookAppointment = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { doctorId, startTime, symptoms } = req.body;

    const patient = await prisma.patientProfile.findUnique({ where: { userId }, include: { user: true } });
    if (!patient) return res.status(404).json({ error: "Patient profile not found" });
    
    const doctor = await prisma.doctorProfile.findUnique({ where: { id: doctorId }, include: { user: true } });

    const appt = await AppointmentService.bookAppointment(patient.id, doctorId, new Date(startTime), symptoms);

    // BACKGROUND TASKS
    fetch('http://localhost:' + (process.env.PORT || 3000) + '/api/ai/pre-visit-summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appointmentId: appt.id, symptoms })
    }).catch(console.error);
    
    if (patient.user && doctor?.user) {
      NotificationService.sendAppointmentConfirmation(patient.user.email, appt).catch(console.error);
      CalendarService.createEvent(appt, doctor.user.email, patient.user.email).catch(console.error);
    }

    res.status(201).json(appt);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const getMyAppointments = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const patient = await prisma.patientProfile.findUnique({ where: { userId } });
    
    const appointments = await prisma.appointment.findMany({
      where: { patientId: patient?.id },
      include: {
        doctor: { include: { user: { select: { name: true } } } },
        aiSummary: true,
        prescriptions: true,
        clinicalNote: true
      },
      orderBy: { startTime: 'desc' }
    });
    res.json(appointments);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
