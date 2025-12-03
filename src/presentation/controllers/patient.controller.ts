import { FastifyReply, FastifyRequest } from 'fastify';
import { CreatePatientUseCase } from '../../domain/use-cases/create-patient/create-patient.use-case';
import { GetPatientUseCase } from '../../domain/use-cases/get-patient/get-patient.use-case';
import { createPatientSchema } from '../schemas/patient.schema';

interface PatientParams {
  patientId: string;
}

export class PatientController {
  constructor(
    private createPatientUseCase: CreatePatientUseCase,
    private getPatientUseCase: GetPatientUseCase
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

    const result = await this.getPatientUseCase.execute(patientId);

    return reply.status(200).send({
      id: result.patient.id,
      fullName: result.patient.fullName,
      email: result.patient.email,
      phone: result.patient.phone,
      appointments: result.appointments.map((appointment) => ({
        id: appointment.id,
        doctorId: appointment.doctorId,
        date: appointment.date.toISOString().split('T')[0],
        time: appointment.time,
        status: appointment.status,
        doctor: appointment.doctor,
        createdAt: appointment.createdAt,
        updatedAt: appointment.updatedAt,
      })),
    });
  }
}
