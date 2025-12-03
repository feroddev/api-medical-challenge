import { PrismaClient } from '@prisma/client';
import { Patient } from '../../domain/entities/patient.entity';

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

  async create(data: {
    fullName: string;
    email: string;
    phone: string;
  }): Promise<Patient> {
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
}

