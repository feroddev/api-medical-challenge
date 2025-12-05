import { FastifyReply, FastifyRequest } from 'fastify';
import { CreateAppointmentUseCase } from '../../domain/use-cases/create-appointment/create-appointment.use-case';
import { CancelAppointmentUseCase } from '../../domain/use-cases/cancel-appointment/cancel-appointment.use-case';
import { createAppointmentSchema } from '../schemas/appointment.schema';
import { formatDate, formatTime } from '../../infrastructure/utils/date-formatter';
import { parsePaginationParams, calculatePagination, PaginatedResult } from '../../infrastructure/utils/pagination';
import { AppointmentRepository } from '../../infrastructure/repositories/appointment.repository';
import { formatCurrency } from '../../infrastructure/utils/currency-formatter';

interface AppointmentParams {
  appointmentId: string;
}

export class AppointmentController {
  constructor(
    private createAppointmentUseCase: CreateAppointmentUseCase,
    private cancelAppointmentUseCase: CancelAppointmentUseCase,
    private appointmentRepository: AppointmentRepository
  ) {}

  async create(request: FastifyRequest, reply: FastifyReply) {
    const validatedData = createAppointmentSchema.parse(request.body);

    const appointment = await this.createAppointmentUseCase.execute(validatedData);

    return reply.status(201).send({
      id: appointment.id,
      patientId: appointment.patientId,
      doctorId: appointment.doctorId,
      date: formatDate(appointment.date),
      hora: formatTime(appointment.time),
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
      date: formatDate(appointment.date),
      hora: formatTime(appointment.time),
      status: appointment.status,
      createdAt: appointment.createdAt,
      updatedAt: appointment.updatedAt,
    });
  }

  async list(request: FastifyRequest, reply: FastifyReply) {
    const pagination = parsePaginationParams(request.query);
    const result = await this.appointmentRepository.findAll(pagination);
    const paginationInfo = calculatePagination(pagination.page, pagination.pageSize, result.total);

    const response: PaginatedResult<{
      id: string;
      patientId: string;
      doctorId: string;
      date: string;
      hora: string;
      status: string;
      patient: {
        id: string;
        fullName: string;
        email: string;
      };
      doctor: {
        id: string;
        name: string;
        specialty: string;
        consultationFee: string;
      };
      createdAt: Date;
      updatedAt: Date;
    }> = {
      data: result.data.map((appointment, index) => ({
        id: appointment.id,
        patientId: appointment.patientId,
        doctorId: appointment.doctorId,
        date: formatDate(appointment.date),
        hora: formatTime(appointment.time),
        status: appointment.status,
        patient: {
          id: result.relations[index].patient.id,
          fullName: result.relations[index].patient.fullName,
          email: result.relations[index].patient.email,
        },
        doctor: {
          id: result.relations[index].doctor.id,
          name: result.relations[index].doctor.name,
          specialty: result.relations[index].doctor.specialty,
          consultationFee: formatCurrency(Number(result.relations[index].doctor.consultationFee)),
        },
        createdAt: appointment.createdAt,
        updatedAt: appointment.updatedAt,
      })),
      pagination: paginationInfo,
    };

    return reply.status(200).send(response);
  }
}
