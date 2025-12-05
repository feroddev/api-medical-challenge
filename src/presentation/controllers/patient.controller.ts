import { FastifyReply, FastifyRequest } from 'fastify';
import { CreatePatientUseCase } from '../../domain/use-cases/create-patient/create-patient.use-case';
import { GetPatientUseCase } from '../../domain/use-cases/get-patient/get-patient.use-case';
import { createPatientSchema } from '../schemas/patient.schema';
import { formatDate, formatTime } from '../../infrastructure/utils/date-formatter';
import { formatCurrency } from '../../infrastructure/utils/currency-formatter';
import { parsePaginationParams, calculatePagination, PaginatedResult } from '../../infrastructure/utils/pagination';
import { PatientRepository } from '../../infrastructure/repositories/patient.repository';

interface PatientParams {
  patientId: string;
}

export class PatientController {
  constructor(
    private createPatientUseCase: CreatePatientUseCase,
    private getPatientUseCase: GetPatientUseCase,
    private patientRepository: PatientRepository
  ) {}

  async create(request: FastifyRequest, reply: FastifyReply) {
    const validatedData = createPatientSchema.parse(request.body);

    const patient = await this.createPatientUseCase.execute(validatedData);

    return reply.status(201).send({
      id: patient.id,
      fullName: patient.fullName,
      email: patient.email,
      phone: patient.phone,
    });
  }

  async getById(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as PatientParams;
    const { patientId } = params;
    const pagination = parsePaginationParams(request.query);

    const result = await this.getPatientUseCase.execute(patientId, pagination);

    const appointments = result.appointments.map((appointment) => ({
      id: appointment.id,
      doctorId: appointment.doctorId,
      date: formatDate(appointment.date),
      hora: formatTime(appointment.time),
      status: appointment.status,
      doctor: {
        ...appointment.doctor,
        consultationFee: formatCurrency(Number(appointment.doctor.consultationFee)),
      },
      createdAt: appointment.createdAt,
      updatedAt: appointment.updatedAt,
    }));

    if (result.totalAppointments !== undefined) {
      const paginationInfo = calculatePagination(
        pagination.page,
        pagination.pageSize,
        result.totalAppointments
      );

      return reply.status(200).send({
        id: result.patient.id,
        fullName: result.patient.fullName,
        email: result.patient.email,
        phone: result.patient.phone,
        appointments,
        pagination: paginationInfo,
      });
    }

    return reply.status(200).send({
      id: result.patient.id,
      fullName: result.patient.fullName,
      email: result.patient.email,
      phone: result.patient.phone,
      appointments,
    });
  }

  async list(request: FastifyRequest, reply: FastifyReply) {
    const pagination = parsePaginationParams(request.query);
    const result = await this.patientRepository.findAll(pagination);
    const paginationInfo = calculatePagination(pagination.page, pagination.pageSize, result.total);

    const response: PaginatedResult<{
      id: string;
      fullName: string;
      email: string;
      phone: string;
    }> = {
      data: result.data.map((patient) => ({
        id: patient.id,
        fullName: patient.fullName,
        email: patient.email,
        phone: patient.phone,
      })),
      pagination: paginationInfo,
    };

    return reply.status(200).send(response);
  }
}
