import { FastifyInstance } from 'fastify';
import { PatientController } from '../controllers/patient.controller';
import { CreatePatientUseCase } from '../../domain/use-cases/create-patient/create-patient.use-case';
import { GetPatientUseCase } from '../../domain/use-cases/get-patient/get-patient.use-case';
import { PatientRepository } from '../../infrastructure/repositories/patient.repository';
import { prisma } from '../../config/database';

export async function patientRoutes(fastify: FastifyInstance) {
  const patientRepository = new PatientRepository(prisma);
  const createPatientUseCase = new CreatePatientUseCase(patientRepository);
  const getPatientUseCase = new GetPatientUseCase(patientRepository);
  const patientController = new PatientController(createPatientUseCase, getPatientUseCase, patientRepository);

  fastify.post(
    '/patients',
    {
      schema: {
        tags: ['patients'],
        description: 'Create a new patient',
        body: {
          type: 'object',
          required: ['fullName', 'email', 'phone'],
          properties: {
            fullName: {
              type: 'string',
              description: 'Patient full name',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Patient email address',
            },
            phone: {
              type: 'string',
              description: 'Patient phone number',
            },
          },
        },
        response: {
          201: {
            type: 'object',
            properties: {
              id: { type: 'string', format: 'uuid' },
              fullName: { type: 'string' },
              email: { type: 'string', format: 'email' },
              phone: { type: 'string' },
            },
          },
          409: {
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
      return patientController.create(request, reply);
    }
  );

  fastify.get(
    '/patients',
    {
      schema: {
        tags: ['patients'],
        description: 'List all patients with pagination',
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
                    fullName: { type: 'string' },
                    email: { type: 'string', format: 'email' },
                    phone: { type: 'string' },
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
      return patientController.list(request, reply);
    }
  );

  fastify.get(
    '/patient/:patientId',
    {
      schema: {
        tags: ['patients'],
        description: 'Get patient by ID with paginated appointments',
        params: {
          type: 'object',
          required: ['patientId'],
          properties: {
            patientId: {
              type: 'string',
              format: 'uuid',
              description: 'Patient ID',
            },
          },
        },
        querystring: {
          type: 'object',
          properties: {
            page: {
              type: 'number',
              minimum: 1,
              default: 1,
              description: 'Page number for appointments',
            },
            pageSize: {
              type: 'number',
              minimum: 1,
              maximum: 100,
              default: 10,
              description: 'Number of appointments per page',
            },
          },
        },
        response: {
          200: {
            type: 'object',
            properties: {
              id: { type: 'string', format: 'uuid' },
              fullName: { type: 'string' },
              email: { type: 'string', format: 'email' },
              phone: { type: 'string' },
              appointments: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string', format: 'uuid' },
                    doctorId: { type: 'string', format: 'uuid' },
                    date: { type: 'string', description: 'Formatted date: "9 de Set, 2025"' },
                    hora: { type: 'string', description: 'Formatted time: "14h30"' },
                    status: {
                      type: 'string',
                      enum: ['AGENDADO', 'EM_CONSULTA', 'FINALIZADO', 'CANCELADO'],
                    },
                    doctor: {
                      type: 'object',
                      properties: {
                        id: { type: 'string', format: 'uuid' },
                        name: { type: 'string' },
                        specialty: { type: 'string' },
                        consultationFee: { type: 'string', description: 'Formatted price: "R$ 100,00"' },
                      },
                    },
                    createdAt: { type: 'string', format: 'date-time' },
                    updatedAt: { type: 'string', format: 'date-time' },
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
          404: {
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
      return patientController.getById(request, reply);
    }
  );
}
