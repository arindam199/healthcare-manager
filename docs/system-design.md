# System Design: Healthcare Appointment & Follow-up Manager

## Overview
This platform connects patients, doctors, and administrators through role-based portals, ensuring a robust, secure, and intuitive appointment booking experience. The core architecture uses a modern tech stack (React, Node.js, PostgreSQL) and relies on event-driven job processing and LLM integrations for intelligent summaries.

## Double-Booking Prevention & Slot Holds
Double-booking is prevented using a robust temporary slot hold mechanism combined with database constraints:
1. **Slot Hold Mechanism**: When a patient selects a time slot, a `SlotHold` record is created for the given `doctorId` and `startTime`, with a short expiration (e.g., 5 minutes). If another user attempts to book or hold the same slot, the system checks for an existing, unexpired hold. 
2. **Database Transactions**: The booking process operates within a PostgreSQL transaction to ensure consistency. 
3. **Unique Constraints**: A compound unique constraint `@@unique([doctorId, startTime])` exists on the `Appointment` table and the `SlotHold` table, offloading the absolute source of truth to the database engine.
4. **Hold Expiration**: A background job periodically sweeps and removes expired `SlotHold` records, ensuring abandoned slots return to the availability pool.

## Doctor Leave Management & Conflicts
When an admin or doctor schedules a leave day:
1. The system creates a `DoctorLeave` record.
2. An asynchronous job is triggered to find all existing `CONFIRMED` appointments for that doctor on the specified date.
3. These appointments are transitioned to `RESCHEDULE_REQUIRED` or `CANCELLED`.
4. Email notifications are dispatched to affected patients explaining the absence and requesting them to reschedule.
5. If Google Calendar integration is active, the respective calendar events are removed or updated.

## LLM Integration & Failure Handling
The system uses an LLM for two primary functions:
1. **Pre-Visit Summary**: Patients submit symptoms, which the LLM summarizes (urgency, chief complaint, suggested questions).
2. **Post-Visit Summary**: Doctors write clinical notes, which the LLM translates into a patient-friendly summary.

**Failure Handling**: The LLM acts as an enhancement, not a critical path. If the LLM API fails:
- Pre-visit: The booking proceeds normally. The raw symptoms are saved in `SymptomSubmission`, and the `AISummary` status is marked as `FAILED` or `PENDING`. The doctor sees the raw symptoms.
- Post-visit: The doctor's clinical notes are securely stored. The post-visit AI summary generation can be retried asynchronously via a background job, ensuring no clinical data is lost due to an LLM timeout.

## External Services & Notifications
- **Email Notifications**: Emails are sent using an abstracted `NotificationService`. Failures are caught, logged, and queued for retry in the background to prevent request blocking.
- **Google Calendar**: Creating calendar events happens asynchronously after booking confirmation. Failures do not rollback the appointment booking.
- **Background Jobs**: A dedicated worker process handles periodic tasks:
  - Sweeping expired slot holds.
  - Dispatching medication reminders based on prescription schedules.
  - Retrying failed email or calendar sync operations.
  - Retrying failed LLM summary generations.

## Security
- **Authentication**: JWT-based authentication with bcrypt password hashing.
- **Authorization**: Strict role-based access control (RBAC). A patient cannot access doctor endpoints; doctors cannot access admin endpoints.
- **Data Privacy**: Patient data is isolated to their user account and their assigned doctors. Queries are strictly scoped to the authenticated user's ID.

This architecture ensures a resilient, scalable, and reliable healthcare management system.
