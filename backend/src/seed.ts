import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');
  
  const password = await bcrypt.hash('password123', 10);

  // Admin
  await prisma.user.upsert({
    where: { email: 'admin@test.com' },
    update: {},
    create: {
      email: 'admin@test.com',
      name: 'Admin User',
      password,
      role: 'ADMIN',
    },
  });

  // Doctor 1
  const d1 = await prisma.user.upsert({
    where: { email: 'doctor1@test.com' },
    update: {},
    create: {
      email: 'doctor1@test.com',
      name: 'Dr. Smith',
      password,
      role: 'DOCTOR',
      doctorProfile: {
        create: {
          specialization: 'Cardiology',
          workingHours: JSON.stringify({ "monday": ["09:00-17:00"], "tuesday": ["09:00-17:00"], "wednesday": ["09:00-17:00"], "thursday": ["09:00-17:00"], "friday": ["09:00-17:00"] }),
          slotDuration: 30
        }
      }
    }
  });

  // Doctor 2
  const d2 = await prisma.user.upsert({
    where: { email: 'doctor2@test.com' },
    update: {},
    create: {
      email: 'doctor2@test.com',
      name: 'Dr. Jones',
      password,
      role: 'DOCTOR',
      doctorProfile: {
        create: {
          specialization: 'Neurology',
          workingHours: JSON.stringify({ "monday": ["10:00-16:00"], "wednesday": ["10:00-16:00"], "friday": ["10:00-16:00"] }),
          slotDuration: 45
        }
      }
    }
  });

  // Patient
  const p1 = await prisma.user.upsert({
    where: { email: 'patient@test.com' },
    update: {},
    create: {
      email: 'patient@test.com',
      name: 'John Doe',
      password,
      role: 'PATIENT',
      patientProfile: {
        create: {}
      }
    }
  });

  console.log('Seeding complete.');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
