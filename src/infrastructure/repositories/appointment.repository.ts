import { PrismaClient } from '@prisma/client';
import { Appointment } from '../../domain/entities/appointment.entity';
import { AppointmentStatus } from '../../types/appointment-status.enum';
import { CreateAppointmentInput } from '../../presentation/schemas/appointment.schema';
import { PaginationParams } from '../utils/pagination';

export class AppointmentRepository {
  constructor(private prisma: PrismaClient) {}

  async create(data: CreateAppointmentInput & { status: AppointmentStatus }): Promise<Appointment> {
    const dateInUTC = new Date(data.date + 'T00:00:00Z');
    const appointment = await this.prisma.appointment.create({
      data: {
        patientId: data.patientId,
        doctorId: data.doctorId,
        date: dateInUTC,
        time: data.time,
        status: data.status,
      },
    });

    return Appointment.fromPrisma({
      id: appointment.id,
      patientId: appointment.patientId,
      doctorId: appointment.doctorId,
      date: appointment.date,
      time: appointment.time,
      status: appointment.status as AppointmentStatus,
      createdAt: appointment.createdAt,
      updatedAt: appointment.updatedAt,
    });
  }

  async findByDoctorDateTime(
    doctorId: string,
    date: Date,
    time: string
  ): Promise<Appointment | null> {
    const startOfDay = new Date(date);
    startOfDay.setUTCHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const appointment = await this.prisma.appointment.findFirst({
      where: {
        doctorId,
        date: {
          gte: startOfDay,
          lt: endOfDay,
        },
        time,
        status: {
          not: 'CANCELADO',
        },
      },
    });

    if (!appointment) {
      return null;
    }

    return Appointment.fromPrisma({
      id: appointment.id,
      patientId: appointment.patientId,
      doctorId: appointment.doctorId,
      date: appointment.date,
      time: appointment.time,
      status: appointment.status as AppointmentStatus,
      createdAt: appointment.createdAt,
      updatedAt: appointment.updatedAt,
    });
  }

  async findByPatientDateTime(
    patientId: string,
    date: Date,
    time: string
  ): Promise<Appointment | null> {
    const startOfDay = new Date(date);
    startOfDay.setUTCHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const appointment = await this.prisma.appointment.findFirst({
      where: {
        patientId,
        date: {
          gte: startOfDay,
          lt: endOfDay,
        },
        time,
        status: {
          not: 'CANCELADO',
        },
      },
    });

    if (!appointment) {
      return null;
    }

    return Appointment.fromPrisma({
      id: appointment.id,
      patientId: appointment.patientId,
      doctorId: appointment.doctorId,
      date: appointment.date,
      time: appointment.time,
      status: appointment.status as AppointmentStatus,
      createdAt: appointment.createdAt,
      updatedAt: appointment.updatedAt,
    });
  }

  async findById(id: string): Promise<Appointment | null> {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
    });

    if (!appointment) {
      return null;
    }

    return Appointment.fromPrisma({
      id: appointment.id,
      patientId: appointment.patientId,
      doctorId: appointment.doctorId,
      date: appointment.date,
      time: appointment.time,
      status: appointment.status as AppointmentStatus,
      createdAt: appointment.createdAt,
      updatedAt: appointment.updatedAt,
    });
  }

  async updateStatus(id: string, status: AppointmentStatus): Promise<Appointment> {
    const appointment = await this.prisma.appointment.update({
      where: { id },
      data: { status },
    });

    return Appointment.fromPrisma({
      id: appointment.id,
      patientId: appointment.patientId,
      doctorId: appointment.doctorId,
      date: appointment.date,
      time: appointment.time,
      status: appointment.status as AppointmentStatus,
      createdAt: appointment.createdAt,
      updatedAt: appointment.updatedAt,
    });
  }

  async findByIdWithRelations(id: string) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
      include: {
        patient: true,
        doctor: true,
      },
    });

    if (!appointment) {
      return null;
    }

    return {
      appointment: Appointment.fromPrisma({
        id: appointment.id,
        patientId: appointment.patientId,
        doctorId: appointment.doctorId,
        date: appointment.date,
        time: appointment.time,
        status: appointment.status as AppointmentStatus,
        createdAt: appointment.createdAt,
        updatedAt: appointment.updatedAt,
      }),
      patient: appointment.patient,
      doctor: appointment.doctor,
    };
  }

  async findAll(pagination: PaginationParams) {
    const skip = (pagination.page - 1) * pagination.pageSize;

    const [appointments, total] = await Promise.all([
      this.prisma.appointment.findMany({
        skip,
        take: pagination.pageSize,
        include: {
          patient: {
            select: {
              id: true,
              fullName: true,
              email: true,
            },
          },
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
          date: 'desc',
        },
      }),
      this.prisma.appointment.count(),
    ]);

    return {
      data: appointments.map((appointment) =>
        Appointment.fromPrisma({
          id: appointment.id,
          patientId: appointment.patientId,
          doctorId: appointment.doctorId,
          date: appointment.date,
          time: appointment.time,
          status: appointment.status as AppointmentStatus,
          createdAt: appointment.createdAt,
          updatedAt: appointment.updatedAt,
        })
      ),
      relations: appointments.map((appointment) => ({
        patient: appointment.patient,
        doctor: appointment.doctor,
      })),
      total,
    };
  }
}
