import { FastifyInstance } from 'fastify';
import { PatientController } from '../controllers/patient.controller';
import { CreatePatientUseCase } from '../../domain/use-cases/create-patient.use-case';
import { PatientRepository } from '../../infrastructure/repositories/patient.repository';
import { prisma } from '../../config/database';

export async function patientRoutes(fastify: FastifyInstance) {
  const patientRepository = new PatientRepository(prisma);
  const createPatientUseCase = new CreatePatientUseCase(patientRepository);
  const patientController = new PatientController(createPatientUseCase);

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
              example: 'João Silva',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Patient email address',
              example: 'joao.silva@example.com',
            },
            phone: {
              type: 'string',
              description: 'Patient phone number',
              example: '11987654321',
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
}

