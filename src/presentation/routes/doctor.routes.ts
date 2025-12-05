import { FastifyInstance } from 'fastify';
import { DoctorController } from '../controllers/doctor.controller';
import { CreateDoctorUseCase } from '../../domain/use-cases/create-doctor/create-doctor.use-case';
import { DoctorRepository } from '../../infrastructure/repositories/doctor.repository';
import { prisma } from '../../config/database';

export async function doctorRoutes(fastify: FastifyInstance) {
  const doctorRepository = new DoctorRepository(prisma);
  const createDoctorUseCase = new CreateDoctorUseCase(doctorRepository);
  const doctorController = new DoctorController(createDoctorUseCase, doctorRepository);

  fastify.get(
    '/doctors',
    {
      schema: {
        tags: ['doctors'],
        description: 'List all doctors with pagination',
        querystring: {
          type: 'object',
          properties: {
            page: {
              type: 'number',
              minimum: 1,
              default: 1,
              description: 'Page number',
            },
            pageSize: {
              type: 'number',
              minimum: 1,
              maximum: 100,
              default: 10,
              description: 'Number of items per page',
            },
          },
        },
        response: {
          200: {
            type: 'object',
            properties: {
              data: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string', format: 'uuid' },
                    name: { type: 'string' },
                    specialty: { type: 'string' },
                    consultationFee: { type: 'string', description: 'Formatted price: "R$ 100,00"' },
                  },
                },
              },
              pagination: {
                type: 'object',
                properties: {
                  page: { type: 'number' },
                  pageSize: { type: 'number' },
                  totalItems: { type: 'number' },
                  totalPages: { type: 'number' },
                  hasNextPage: { type: 'boolean' },
                  hasPreviousPage: { type: 'boolean' },
                },
              },
            },
          },
        },
      },
    },
    async (request, reply) => {
      return doctorController.list(request, reply);
    }
  );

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

