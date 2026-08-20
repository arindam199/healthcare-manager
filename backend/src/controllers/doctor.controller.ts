import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';

export const getAppointments = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const doctor = await prisma.doctorProfile.findUnique({ where: { userId } });
    
    if (!doctor) return res.status(404).json({ error: "Doctor profile not found" });

    const appointments = await prisma.appointment.findMany({
      where: { doctorId: doctor.id },
      include: {
        patient: { include: { user: { select: { name: true, email: true } } } },
        symptoms: true,
        aiSummary: true,
        clinicalNote: true,
        prescriptions: true
      },
      orderBy: { startTime: 'asc' }
    });
    res.json(appointments);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const addClinicalNote = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { notes, diagnosis } = req.body;

    const note = await prisma.clinicalNote.create({
      data: {
        appointmentId: id,
        notes,
        diagnosis
      }
    });

    // TRIGGER POST VISIT SUMMARY
    fetch('http://localhost:' + (process.env.PORT || 3000) + '/api/ai/post-visit-summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appointmentId: id, notes })
    }).catch(console.error);

    res.status(201).json(note);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const addPrescription = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { medication, dosage, frequency, startDate, endDate, instructions } = req.body;

    const prescription = await prisma.prescription.create({
      data: {
        appointmentId: id,
        medication,
        dosage,
        frequency,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        instructions
      }
    });

    res.status(201).json(prescription);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};
