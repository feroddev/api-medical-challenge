import { FastifyReply, FastifyRequest } from 'fastify';
import { CreateDoctorUseCase } from '../../domain/use-cases/create-doctor/create-doctor.use-case';
import { createDoctorSchema } from '../schemas/doctor.schema';

export class DoctorController {
  constructor(private createDoctorUseCase: CreateDoctorUseCase) {}

  async create(request: FastifyRequest, reply: FastifyReply) {
    const validatedData = createDoctorSchema.parse(request.body);

    const doctor = await this.createDoctorUseCase.execute(validatedData);

    return reply.status(201).send({
      id: doctor.id,
      name: doctor.name,
      specialty: doctor.specialty,
    });
  }
}

