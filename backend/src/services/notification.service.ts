export class NotificationService {
  static async sendEmail(to: string, subject: string, body: string) {
    try {
      // Mock email sending
      console.log(`\n=== EMAIL TO: ${to} ===\nSubject: ${subject}\n\n${body}\n=====================\n`);
      // Simulating network delay
      await new Promise(resolve => setTimeout(resolve, 500));
      return true;
    } catch (error) {
      console.error("Failed to send email:", error);
      // Implement retry mechanism in actual implementation
      return false;
    }
  }

  static async sendAppointmentConfirmation(email: string, appointmentDetails: any) {
    const subject = "Appointment Confirmation";
    const body = `Your appointment is confirmed for ${appointmentDetails.date} at ${appointmentDetails.startTime}.`;
    return this.sendEmail(email, subject, body);
  }

  static async sendRescheduleRequired(email: string, appointmentDetails: any) {
    const subject = "Appointment Reschedule Required";
    const body = `Your appointment for ${appointmentDetails.date} needs to be rescheduled due to doctor unavailability.`;
    return this.sendEmail(email, subject, body);
  }

  static async sendMedicationReminder(email: string, medicationName: string) {
    const subject = "Medication Reminder";
    const body = `Reminder to take your medication: ${medicationName}.`;
    return this.sendEmail(email, subject, body);
  }
}
