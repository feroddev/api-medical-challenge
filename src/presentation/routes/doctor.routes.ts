import { FastifyInstance } from 'fastify';
import { DoctorController } from '../controllers/doctor.controller';
import { CreateDoctorUseCase } from '../../domain/use-cases/create-doctor/create-doctor.use-case';
import { DoctorRepository } from '../../infrastructure/repositories/doctor.repository';
import { prisma } from '../../config/database';

export async function doctorRoutes(fastify: FastifyInstance) {
  const doctorRepository = new DoctorRepository(prisma);
  const createDoctorUseCase = new CreateDoctorUseCase(doctorRepository);
  const doctorController = new DoctorController(createDoctorUseCase);

  fastify.post(
    '/doctor',
    {
      schema: {
        tags: ['doctors'],
        description: 'Create a new doctor',
        body: {
          type: 'object',
          required: ['name', 'specialty', 'consultationFee'],
          properties: {
            name: {
              type: 'string',
              description: 'Doctor name',
            },
            specialty: {
              type: 'string',
              description: 'Doctor specialty',
            },
            consultationFee: {
              type: 'number',
              description: 'Consultation fee',
            },
          },
        },
        response: {
          201: {
            type: 'object',
            properties: {
              id: { type: 'string', format: 'uuid' },
              name: { type: 'string' },
              specialty: { type: 'string' },
            },
          },
          400: {
            type: 'object',
            properties: {
              error: {
                type: 'object',
                properties: {
                  message: { type: 'string' },
                  statusCode: { type: 'number' },
                },
              },
            },
          },
        },
      },
    },
    async (request, reply) => {
      return doctorController.create(request, reply);
    }
  );
}

