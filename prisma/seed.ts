import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  console.log('👤 Creating patients...');
  const patient1 = await prisma.patient.upsert({
    where: { email: 'joao.silva@email.com' },
    update: {},
    create: {
      fullName: 'João Silva',
      email: 'joao.silva@email.com',
      phone: '(11) 98765-4321',
    },
  });

  const patient2 = await prisma.patient.upsert({
    where: { email: 'maria.santos@email.com' },
    update: {},
    create: {
      fullName: 'Maria Santos',
      email: 'maria.santos@email.com',
      phone: '(11) 97654-3210',
    },
  });

  console.log('✅ Patients created:', { patient1: patient1.id, patient2: patient2.id });

  console.log('👨‍⚕️ Creating doctors with single schedules...');

  let doctor1 = await prisma.doctor.findFirst({
    where: { name: 'Dr. Carlos Mendes' },
    include: { schedules: true },
  });

  if (!doctor1) {
    doctor1 = await prisma.doctor.create({
      data: {
        name: 'Dr. Carlos Mendes',
        specialty: 'Cardiologia',
        consultationFee: 250.0,
        schedules: {
          create: {
            availableFromWeekDay: 1,
            availableToWeekDay: 1,
            availableFromTime: '08:00:00',
            availableToTime: '12:00:00',
          },
        },
      },
      include: {
        schedules: true,
      },
    });
  } else {
    if (doctor1.schedules.length !== 1) {
      await prisma.schedule.deleteMany({
        where: { doctorId: doctor1.id },
      });
      await prisma.schedule.create({
        data: {
          doctorId: doctor1.id,
          availableFromWeekDay: 1,
          availableToWeekDay: 1,
          availableFromTime: '08:00:00',
          availableToTime: '12:00:00',
        },
      });
      doctor1 = await prisma.doctor.findFirst({
        where: { id: doctor1.id },
        include: { schedules: true },
      })!;
    }
  }

  let doctor2 = await prisma.doctor.findFirst({
    where: { name: 'Dra. Ana Paula' },
    include: { schedules: true },
  });

  if (!doctor2) {
    doctor2 = await prisma.doctor.create({
      data: {
        name: 'Dra. Ana Paula',
        specialty: 'Pediatria',
        consultationFee: 180.0,
        schedules: {
          create: {
            availableFromWeekDay: 3,
            availableToWeekDay: 3,
            availableFromTime: '14:00:00',
            availableToTime: '18:00:00',
          },
        },
      },
      include: {
        schedules: true,
      },
    });
  } else {
    if (doctor2.schedules.length !== 1) {
      await prisma.schedule.deleteMany({
        where: { doctorId: doctor2.id },
      });
      await prisma.schedule.create({
        data: {
          doctorId: doctor2.id,
          availableFromWeekDay: 3,
          availableToWeekDay: 3,
          availableFromTime: '14:00:00',
          availableToTime: '18:00:00',
        },
      });
      doctor2 = await prisma.doctor.findFirst({
        where: { id: doctor2.id },
        include: { schedules: true },
      })!;
    }
  }

  console.log('✅ Doctors with single schedules created:', {
    doctor1: doctor1.id,
    doctor2: doctor2.id,
  });

  console.log('👨‍⚕️ Creating doctors with multiple schedules...');

  let doctor3 = await prisma.doctor.findFirst({
    where: { name: 'Dr. Roberto Alves' },
    include: { schedules: true },
  });

  if (!doctor3) {
    doctor3 = await prisma.doctor.create({
      data: {
        name: 'Dr. Roberto Alves',
        specialty: 'Ortopedia',
        consultationFee: 300.0,
        schedules: {
          create: [
            {
              availableFromWeekDay: 1,
              availableToWeekDay: 1,
              availableFromTime: '09:00:00',
              availableToTime: '12:00:00',
            },
            {
              availableFromWeekDay: 3,
              availableToWeekDay: 3,
              availableFromTime: '09:00:00',
              availableToTime: '12:00:00',
            },
            {
              availableFromWeekDay: 5,
              availableToWeekDay: 5,
              availableFromTime: '14:00:00',
              availableToTime: '17:00:00',
            },
          ],
        },
      },
      include: {
        schedules: true,
      },
    });
  } else {
    if (doctor3.schedules.length < 2) {
      await prisma.schedule.deleteMany({
        where: { doctorId: doctor3.id },
      });
      await prisma.schedule.createMany({
        data: [
          {
            doctorId: doctor3.id,
            availableFromWeekDay: 1,
            availableToWeekDay: 1,
            availableFromTime: '09:00:00',
            availableToTime: '12:00:00',
          },
          {
            doctorId: doctor3.id,
            availableFromWeekDay: 3,
            availableToWeekDay: 3,
            availableFromTime: '09:00:00',
            availableToTime: '12:00:00',
          },
          {
            doctorId: doctor3.id,
            availableFromWeekDay: 5,
            availableToWeekDay: 5,
            availableFromTime: '14:00:00',
            availableToTime: '17:00:00',
          },
        ],
      });
      doctor3 = await prisma.doctor.findFirst({
        where: { id: doctor3.id },
        include: { schedules: true },
      })!;
    }
  }

  let doctor4 = await prisma.doctor.findFirst({
    where: { name: 'Dra. Fernanda Costa' },
    include: { schedules: true },
  });

  if (!doctor4) {
    doctor4 = await prisma.doctor.create({
      data: {
        name: 'Dra. Fernanda Costa',
        specialty: 'Dermatologia',
        consultationFee: 220.0,
        schedules: {
          create: [
            {
              availableFromWeekDay: 2,
              availableToWeekDay: 2,
              availableFromTime: '08:00:00',
              availableToTime: '11:00:00',
            },
            {
              availableFromWeekDay: 4,
              availableToWeekDay: 4,
              availableFromTime: '13:00:00',
              availableToTime: '16:00:00',
            },
            {
              availableFromWeekDay: 6,
              availableToWeekDay: 6,
              availableFromTime: '09:00:00',
              availableToTime: '12:00:00',
            },
          ],
        },
      },
      include: {
        schedules: true,
      },
    });
  } else {
    if (doctor4.schedules.length < 2) {
      await prisma.schedule.deleteMany({
        where: { doctorId: doctor4.id },
      });
      await prisma.schedule.createMany({
        data: [
          {
            doctorId: doctor4.id,
            availableFromWeekDay: 2,
            availableToWeekDay: 2,
            availableFromTime: '08:00:00',
            availableToTime: '11:00:00',
          },
          {
            doctorId: doctor4.id,
            availableFromWeekDay: 4,
            availableToWeekDay: 4,
            availableFromTime: '13:00:00',
            availableToTime: '16:00:00',
          },
          {
            doctorId: doctor4.id,
            availableFromWeekDay: 6,
            availableToWeekDay: 6,
            availableFromTime: '09:00:00',
            availableToTime: '12:00:00',
          },
        ],
      });
      doctor4 = await prisma.doctor.findFirst({
        where: { id: doctor4.id },
        include: { schedules: true },
      })!;
    }
  }

  console.log('✅ Doctors with multiple schedules created:', {
    doctor3: doctor3.id,
    doctor4: doctor4.id,
  });

  console.log('👨‍⚕️ Creating doctors with Monday to Friday schedules (8am-5pm)...');

  let doctor5 = await prisma.doctor.findFirst({
    where: { name: 'Dr. Lucas Oliveira' },
    include: { schedules: true },
  });

  if (!doctor5) {
    doctor5 = await prisma.doctor.create({
      data: {
        name: 'Dr. Lucas Oliveira',
        specialty: 'Clínica Geral',
        consultationFee: 200.0,
        schedules: {
          create: {
            availableFromWeekDay: 1,
            availableToWeekDay: 5,
            availableFromTime: '08:00:00',
            availableToTime: '17:00:00',
          },
        },
      },
      include: {
        schedules: true,
      },
    });
  } else {
    if (doctor5.schedules.length !== 1 || 
        doctor5.schedules[0].availableFromWeekDay !== 1 || 
        doctor5.schedules[0].availableToWeekDay !== 5) {
      await prisma.schedule.deleteMany({
        where: { doctorId: doctor5.id },
      });
      await prisma.schedule.create({
        data: {
          doctorId: doctor5.id,
          availableFromWeekDay: 1,
          availableToWeekDay: 5,
          availableFromTime: '08:00:00',
          availableToTime: '17:00:00',
        },
      });
      doctor5 = await prisma.doctor.findFirst({
        where: { id: doctor5.id },
        include: { schedules: true },
      })!;
    }
  }

  let doctor6 = await prisma.doctor.findFirst({
    where: { name: 'Dra. Juliana Martins' },
    include: { schedules: true },
  });

  if (!doctor6) {
    doctor6 = await prisma.doctor.create({
      data: {
        name: 'Dra. Juliana Martins',
        specialty: 'Ginecologia',
        consultationFee: 280.0,
        schedules: {
          create: {
            availableFromWeekDay: 1,
            availableToWeekDay: 5,
            availableFromTime: '08:00:00',
            availableToTime: '17:00:00',
          },
        },
      },
      include: {
        schedules: true,
      },
    });
  } else {
    if (doctor6.schedules.length !== 1 || 
        doctor6.schedules[0].availableFromWeekDay !== 1 || 
        doctor6.schedules[0].availableToWeekDay !== 5) {
      await prisma.schedule.deleteMany({
        where: { doctorId: doctor6.id },
      });
      await prisma.schedule.create({
        data: {
          doctorId: doctor6.id,
          availableFromWeekDay: 1,
          availableToWeekDay: 5,
          availableFromTime: '08:00:00',
          availableToTime: '17:00:00',
        },
      });
      doctor6 = await prisma.doctor.findFirst({
        where: { id: doctor6.id },
        include: { schedules: true },
      })!;
    }
  }

  console.log('✅ Doctors with Monday to Friday schedules created:', {
    doctor5: doctor5.id,
    doctor6: doctor6.id,
  });

  const allDoctors = await prisma.doctor.findMany({
    include: { schedules: true },
    orderBy: { name: 'asc' },
  });

  const doctorsCount = await prisma.doctor.count();
  const schedulesCount = await prisma.schedule.count();
  const patientsCount = await prisma.patient.count();

  console.log('\n📊 Seeding summary:');
  console.log(`   - Doctors: ${doctorsCount}`);
  console.log(`   - Schedules: ${schedulesCount}`);
  console.log(`   - Patients: ${patientsCount}`);
  console.log('\n📋 Doctors schedules details:');
  allDoctors.forEach((doctor) => {
    const scheduleType = doctor.schedules.length === 1 ? 'Individual' : 'Multiple';
    console.log(`   - ${doctor.name}: ${doctor.schedules.length} schedule(s) (${scheduleType})`);
  });
  console.log('\n✅ Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

