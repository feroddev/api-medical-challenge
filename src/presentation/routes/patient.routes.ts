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
  const patientController = new PatientController(createPatientUseCase, getPatientUseCase);

  fastify.post(
    '/pacients',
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
    '/patient/:patientId',
    {
      schema: {
        tags: ['patients'],
        description: 'Get patient by ID with all appointments',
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
                    date: { type: 'string' },
                    time: { type: 'string' },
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
                      },
                    },
                    createdAt: { type: 'string', format: 'date-time' },
                    updatedAt: { type: 'string', format: 'date-time' },
                  },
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

