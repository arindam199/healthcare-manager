import cron from 'node-cron';
import { prisma } from '../utils/prisma';
import { NotificationService } from '../services/notification.service';

export const startJobs = () => {
  // Clear expired slot holds every minute
  cron.schedule('* * * * *', async () => {
    try {
      const deleted = await prisma.slotHold.deleteMany({
        where: {
          expiresAt: { lt: new Date() }
        }
      });
      if (deleted.count > 0) {
        console.log(`[Job] Cleared ${deleted.count} expired slot holds`);
      }
    } catch (error) {
      console.error('[Job Error] Failed to clear slot holds', error);
    }
  });

  // Medication reminders every hour (simplified)
  cron.schedule('0 * * * *', async () => {
    try {
      const reminders = await prisma.medicationReminder.findMany({
        where: {
          sent: false,
          reminderTime: { lte: new Date() }
        },
        include: {
          prescription: {
            include: {
              appointment: {
                include: {
                  patient: { include: { user: true } }
                }
              }
            }
          }
        }
      });

      for (const reminder of reminders) {
        const user = reminder.prescription.appointment.patient.user;
        if (user) {
          await NotificationService.sendMedicationReminder(user.email, reminder.prescription.medication);
          await prisma.medicationReminder.update({
            where: { id: reminder.id },
            data: { sent: true }
          });
        }
      }
    } catch (error) {
      console.error('[Job Error] Medication reminders', error);
    }
  });

  console.log('[Jobs] Background jobs started');
};
