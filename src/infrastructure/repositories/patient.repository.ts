import { PrismaClient } from '@prisma/client';
import { Patient } from '../../domain/entities/patient.entity';
import { CreatePatientInput } from '../../domain/use-cases/create-patient/types/create-patient.types';

export class PatientRepository {
  constructor(private prisma: PrismaClient) {}

  async findByEmail(email: string): Promise<Patient | null> {
    const patient = await this.prisma.patient.findUnique({
      where: { email },
    });

    if (!patient) {
      return null;
    }

    return Patient.fromPrisma({
      id: patient.id,
      fullName: patient.fullName,
      email: patient.email,
      phone: patient.phone,
      createdAt: patient.createdAt,
      updatedAt: patient.updatedAt,
    });
  }

  async create(data: CreatePatientInput): Promise<Patient> {
    const patient = await this.prisma.patient.create({
      data: {
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
      },
    });

    return Patient.fromPrisma({
      id: patient.id,
      fullName: patient.fullName,
      email: patient.email,
      phone: patient.phone,
      createdAt: patient.createdAt,
      updatedAt: patient.updatedAt,
    });
  }

  async findById(id: string): Promise<Patient | null> {
    const patient = await this.prisma.patient.findUnique({
      where: { id },
    });

    if (!patient) {
      return null;
    }

    return Patient.fromPrisma({
      id: patient.id,
      fullName: patient.fullName,
      email: patient.email,
      phone: patient.phone,
      createdAt: patient.createdAt,
      updatedAt: patient.updatedAt,
    });
  }

  async findByIdWithAppointments(id: string) {
    const patient = await this.prisma.patient.findUnique({
      where: { id },
      include: {
        appointments: {
          include: {
            doctor: {
              select: {
                id: true,
                name: true,
                specialty: true,
              },
            },
          },
          orderBy: {
            date: 'asc',
          },
        },
      },
    });

    if (!patient) {
      return null;
    }

    return {
      patient: Patient.fromPrisma({
        id: patient.id,
        fullName: patient.fullName,
        email: patient.email,
        phone: patient.phone,
        createdAt: patient.createdAt,
        updatedAt: patient.updatedAt,
      }),
      appointments: patient.appointments.map((appointment) => ({
        id: appointment.id,
        doctorId: appointment.doctorId,
        date: appointment.date,
        time: appointment.time,
        status: appointment.status,
        doctor: {
          id: appointment.doctor.id,
          name: appointment.doctor.name,
          specialty: appointment.doctor.specialty,
        },
        createdAt: appointment.createdAt,
        updatedAt: appointment.updatedAt,
      })),
    };
  }
}
