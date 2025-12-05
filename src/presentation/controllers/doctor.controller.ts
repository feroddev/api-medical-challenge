import { FastifyReply, FastifyRequest } from 'fastify';
import { CreateDoctorUseCase } from '../../domain/use-cases/create-doctor/create-doctor.use-case';
import { createDoctorSchema } from '../schemas/doctor.schema';
import { parsePaginationParams, calculatePagination, PaginatedResult } from '../../infrastructure/utils/pagination';
import { DoctorRepository } from '../../infrastructure/repositories/doctor.repository';
import { formatCurrency } from '../../infrastructure/utils/currency-formatter';

export class DoctorController {
  constructor(
    private createDoctorUseCase: CreateDoctorUseCase,
    private doctorRepository: DoctorRepository
  ) {}

  async create(request: FastifyRequest, reply: FastifyReply) {
    const validatedData = createDoctorSchema.parse(request.body);

    const doctor = await this.createDoctorUseCase.execute(validatedData);

    return reply.status(201).send({
      id: doctor.id,
      name: doctor.name,
      specialty: doctor.specialty,
    });
  }

  async list(request: FastifyRequest, reply: FastifyReply) {
    const pagination = parsePaginationParams(request.query);
    const result = await this.doctorRepository.findAll(pagination);
    const paginationInfo = calculatePagination(pagination.page, pagination.pageSize, result.total);

    const response: PaginatedResult<{
      id: string;
      name: string;
      specialty: string;
      consultationFee: string;
    }> = {
      data: result.data.map((doctor) => ({
        id: doctor.id,
        name: doctor.name,
        specialty: doctor.specialty,
        consultationFee: formatCurrency(doctor.consultationFee),
      })),
      pagination: paginationInfo,
    };

    return reply.status(200).send(response);
  }
}

