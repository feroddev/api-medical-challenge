import { FastifyReply, FastifyRequest } from 'fastify';
import { CreateAppointmentUseCase } from '../../domain/use-cases/create-appointment/create-appointment.use-case';
import { CancelAppointmentUseCase } from '../../domain/use-cases/cancel-appointment/cancel-appointment.use-case';
import { createAppointmentSchema } from '../schemas/appointment.schema';

interface AppointmentParams {
  appointmentId: string;
}

export class AppointmentController {
  constructor(
    private createAppointmentUseCase: CreateAppointmentUseCase,
    private cancelAppointmentUseCase: CancelAppointmentUseCase
  ) {}

  async create(request: FastifyRequest, reply: FastifyReply) {
    const validatedData = createAppointmentSchema.parse(request.body);

    const appointment = await this.createAppointmentUseCase.execute(validatedData);

    return reply.status(201).send({
      id: appointment.id,
      patientId: appointment.patientId,
      doctorId: appointment.doctorId,
      date: appointment.date.toISOString().split('T')[0],
      time: appointment.time,
      status: appointment.status,
      createdAt: appointment.createdAt,
      updatedAt: appointment.updatedAt,
    });
  }

  async cancel(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as AppointmentParams;
    const { appointmentId } = params;

    const appointment = await this.cancelAppointmentUseCase.execute(appointmentId);

    return reply.status(200).send({
      id: appointment.id,
      patientId: appointment.patientId,
      doctorId: appointment.doctorId,
      date: appointment.date.toISOString().split('T')[0],
      time: appointment.time,
      status: appointment.status,
      createdAt: appointment.createdAt,
      updatedAt: appointment.updatedAt,
    });
  }
}
