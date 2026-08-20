import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import bcrypt from 'bcrypt';
import { Role } from '@prisma/client';

export const getStats = async (req: Request, res: Response) => {
  try {
    const totalPatients = await prisma.user.count({ where: { role: 'PATIENT' } });
    const totalDoctors = await prisma.user.count({ where: { role: 'DOCTOR' } });
    const totalAppointments = await prisma.appointment.count();
    
    res.json({ totalPatients, totalDoctors, totalAppointments });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const createDoctor = async (req: Request, res: Response) => {
  try {
    const { email, password, name, specialization, slotDuration, workingHours } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: 'DOCTOR'
      }
    });

    const doctor = await prisma.doctorProfile.create({
      data: {
        userId: user.id,
        specialization,
        slotDuration,
        workingHours: workingHours ? JSON.stringify(workingHours) : JSON.stringify({ "monday": ["09:00-17:00"] })
      }
    });

    res.status(201).json({ user, doctor });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const setLeave = async (req: Request, res: Response) => {
  try {
    const { id } = req.params; // doctorProfileId
    const { date, reason } = req.body;

    const leave = await prisma.doctorLeave.create({
      data: {
        doctorId: id,
        date: new Date(date),
        reason
      }
    });

    // Cancel existing appointments
    const startOfDay = new Date(date);
    startOfDay.setUTCHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const affected = await prisma.appointment.updateMany({
      where: {
        doctorId: id,
        startTime: { gte: startOfDay, lt: endOfDay },
        status: 'CONFIRMED'
      },
      data: {
        status: 'RESCHEDULE_REQUIRED'
      }
    });

    res.status(201).json({ leave, affected: affected.count });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};
