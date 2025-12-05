import { PrismaClient } from '@prisma/client';
import { Patient } from '../../domain/entities/patient.entity';
import { CreatePatientInput } from '../../domain/use-cases/create-patient/types/create-patient.types';
import { PaginationParams } from '../utils/pagination';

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

  async findByIdWithAppointments(id: string, pagination?: PaginationParams) {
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
                consultationFee: true,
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

    const totalAppointments = patient.appointments.length;
    let appointments = patient.appointments;

    if (pagination) {
      const skip = (pagination.page - 1) * pagination.pageSize;
      appointments = patient.appointments.slice(skip, skip + pagination.pageSize);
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
      appointments: appointments.map((appointment) => ({
        id: appointment.id,
        doctorId: appointment.doctorId,
        date: appointment.date,
        time: appointment.time,
        status: appointment.status,
        doctor: {
          id: appointment.doctor.id,
          name: appointment.doctor.name,
          specialty: appointment.doctor.specialty,
          consultationFee: appointment.doctor.consultationFee,
        },
        createdAt: appointment.createdAt,
        updatedAt: appointment.updatedAt,
      })),
      totalAppointments,
    };
  }

  async findAll(pagination: PaginationParams) {
    const skip = (pagination.page - 1) * pagination.pageSize;

    const [patients, total] = await Promise.all([
      this.prisma.patient.findMany({
        skip,
        take: pagination.pageSize,
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.patient.count(),
    ]);

    return {
      data: patients.map((patient) =>
        Patient.fromPrisma({
          id: patient.id,
          fullName: patient.fullName,
          email: patient.email,
          phone: patient.phone,
          createdAt: patient.createdAt,
          updatedAt: patient.updatedAt,
        })
      ),
      total,
    };
  }
}
