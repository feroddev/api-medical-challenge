import { FastifyReply, FastifyRequest } from 'fastify';
import { CreatePatientUseCase } from '../../domain/use-cases/create-patient/create-patient.use-case';
import { createPatientSchema } from '../schemas/patient.schema';

export class PatientController {
  constructor(private createPatientUseCase: CreatePatientUseCase) {}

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
}

