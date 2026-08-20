import { prisma } from '../utils/prisma';
import { AppointmentStatus } from '@prisma/client';

export class AppointmentService {
  static async getAvailableSlots(doctorId: string, date: string) {
    const doctor = await prisma.doctorProfile.findUnique({ where: { id: doctorId } });
    if (!doctor) throw new Error("Doctor not found");

    const startOfDay = new Date(date);
    startOfDay.setUTCHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const isLeave = await prisma.doctorLeave.findFirst({
      where: {
        doctorId,
        date: startOfDay
      }
    });

    if (isLeave) return []; // No slots if on leave

    // Simplified working hours logic for demo
    // Assuming 9 AM to 5 PM
    const slots = [];
    let currentTime = new Date(startOfDay);
    currentTime.setUTCHours(9, 0, 0, 0);
    const endTime = new Date(startOfDay);
    endTime.setUTCHours(17, 0, 0, 0);

    const slotDurationMs = doctor.slotDuration * 60000;

    // Fetch existing appointments and active holds
    const existingAppointments = await prisma.appointment.findMany({
      where: {
        doctorId,
        date: startOfDay,
        status: { notIn: ['CANCELLED', 'RESCHEDULE_REQUIRED'] }
      }
    });

    const activeHolds = await prisma.slotHold.findMany({
      where: {
        doctorId,
        startTime: { gte: startOfDay, lt: endOfDay },
        expiresAt: { gt: new Date() }
      }
    });

    const occupiedTimes = new Set([
      ...existingAppointments.map(a => a.startTime.toISOString()),
      ...activeHolds.map(h => h.startTime.toISOString())
    ]);

    while (currentTime < endTime) {
      if (!occupiedTimes.has(currentTime.toISOString())) {
        slots.push(new Date(currentTime));
      }
      currentTime = new Date(currentTime.getTime() + slotDurationMs);
    }

    return slots;
  }

  static async holdSlot(doctorId: string, startTime: Date) {
    // Expires in 5 minutes
    const expiresAt = new Date(Date.now() + 5 * 60000);

    // Run in transaction to prevent double holding
    return prisma.$transaction(async (tx) => {
      // Check for existing unexpired hold
      const existingHold = await tx.slotHold.findUnique({
        where: {
          doctorId_startTime: { doctorId, startTime }
        }
      });

      if (existingHold) {
        if (existingHold.expiresAt > new Date()) {
          throw new Error("Slot is currently held by another user");
        } else {
          // Delete expired hold
          await tx.slotHold.delete({ where: { id: existingHold.id } });
        }
      }

      // Check for existing appointment
      const existingAppt = await tx.appointment.findUnique({
        where: {
          doctorId_startTime: { doctorId, startTime }
        }
      });

      if (existingAppt && existingAppt.status !== 'CANCELLED') {
        throw new Error("Slot already booked");
      }

      return tx.slotHold.create({
        data: {
          doctorId,
          startTime,
          expiresAt
        }
      });
    });
  }

  static async bookAppointment(patientId: string, doctorId: string, startTime: Date, symptoms: string) {
    return prisma.$transaction(async (tx) => {
      // Check hold
      const hold = await tx.slotHold.findUnique({
        where: { doctorId_startTime: { doctorId, startTime } }
      });

      // We could require a hold to belong to the user, but for simplicity we just check if it's held
      // If it exists and hasn't expired, we proceed and delete it. If no hold, we can book if available.
      
      const existingAppt = await tx.appointment.findUnique({
        where: { doctorId_startTime: { doctorId, startTime } }
      });

      if (existingAppt && existingAppt.status !== 'CANCELLED') {
        throw new Error("Slot already booked");
      }

      const doctor = await tx.doctorProfile.findUnique({ where: { id: doctorId } });
      const date = new Date(startTime);
      date.setUTCHours(0,0,0,0);
      
      const endTime = new Date(startTime.getTime() + (doctor?.slotDuration || 30) * 60000);

      const appointment = await tx.appointment.create({
        data: {
          patientId,
          doctorId,
          date,
          startTime,
          endTime,
          status: 'CONFIRMED',
          symptoms: {
            create: { symptoms }
          }
        }
      });

      if (hold) {
        await tx.slotHold.delete({ where: { id: hold.id } });
      }

      return appointment;
    });
  }
}
