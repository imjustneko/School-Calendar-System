import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminHash = await bcrypt.hash('Admin@123456', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@schoolcal.com' },
    update: {},
    create: {
      email: 'admin@schoolcal.com',
      name: 'School Admin',
      passwordHash: adminHash,
      role: Role.ADMIN,
    },
  });

  // Create regular user
  const userHash = await bcrypt.hash('User@123456', 12);
  const user = await prisma.user.upsert({
    where: { email: 'student@schoolcal.com' },
    update: {},
    create: {
      email: 'student@schoolcal.com',
      name: 'Alex Student',
      passwordHash: userHash,
      role: Role.USER,
    },
  });

  // Create sample events
  const now = new Date();
  const events = [
    {
      title: 'Annual Science Fair',
      description: 'Students present their science projects to faculty and parents. All grades welcome to participate.',
      date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7),
      startTime: '09:00',
      endTime: '14:00',
      location: 'Main Gymnasium',
      creatorId: admin.id,
    },
    {
      title: 'Parent-Teacher Conference',
      description: 'Schedule 20-minute meetings with teachers to discuss student progress and upcoming curriculum.',
      date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 14),
      startTime: '14:00',
      endTime: '18:00',
      location: 'Classroom Building A',
      creatorId: admin.id,
    },
    {
      title: 'Spring Sports Day',
      description: 'Annual inter-school sports competition. Track, field, and team sports events throughout the day.',
      date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 21),
      startTime: '08:00',
      endTime: '17:00',
      location: 'School Sports Field',
      creatorId: admin.id,
    },
    {
      title: 'Graduation Ceremony',
      description: 'Celebrating the graduating class. Formal attire required. Families welcome.',
      date: new Date(now.getFullYear(), now.getMonth() + 1, 15),
      startTime: '10:00',
      endTime: '12:00',
      location: 'Auditorium',
      creatorId: admin.id,
    },
  ];

  for (const eventData of events) {
    const event = await prisma.event.create({ data: eventData });
    // Have the student join the first two events
    if (events.indexOf(eventData) < 2) {
      await prisma.eventJoin.upsert({
        where: { userId_eventId: { userId: user.id, eventId: event.id } },
        update: {},
        create: { userId: user.id, eventId: event.id },
      });
    }
  }

  console.log('✅ Seed complete!');
  console.log('👤 Admin login: admin@schoolcal.com / Admin@123456');
  console.log('👤 User login:  student@schoolcal.com / User@123456');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
