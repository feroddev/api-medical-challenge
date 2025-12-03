import { PrismaClient } from '@prisma/client';
import { Appointment } from '../../domain/entities/appointment.entity';
import { AppointmentStatus } from '../../types/appointment-status.enum';
import { CreateAppointmentInput } from '../../presentation/schemas/appointment.schema';

export class AppointmentRepository {
  constructor(private prisma: PrismaClient) {}

  async create(data: CreateAppointmentInput & { status: AppointmentStatus }): Promise<Appointment> {
    const appointment = await this.prisma.appointment.create({
      data: {
        patientId: data.patientId,
        doctorId: data.doctorId,
        date: new Date(data.date),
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
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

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
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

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
}
