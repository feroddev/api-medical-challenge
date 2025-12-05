import { FastifyInstance } from 'fastify';
import { ScheduleController } from '../controllers/schedule.controller';
import { CreateScheduleUseCase } from '../../domain/use-cases/create-schedule/create-schedule.use-case';
import { ScheduleRepository } from '../../infrastructure/repositories/schedule.repository';
import { DoctorRepository } from '../../infrastructure/repositories/doctor.repository';
import { prisma } from '../../config/database';

export async function scheduleRoutes(fastify: FastifyInstance) {
  const scheduleRepository = new ScheduleRepository(prisma);
  const doctorRepository = new DoctorRepository(prisma);
  const createScheduleUseCase = new CreateScheduleUseCase(
    scheduleRepository,
    doctorRepository
  );
  const scheduleController = new ScheduleController(createScheduleUseCase);

  fastify.post(
    '/doctors/:doctorId/agenda',
    {
      schema: {
        tags: ['schedules'],
        description: 'Create a schedule for a doctor',
        params: {
          type: 'object',
          required: ['doctorId'],
          properties: {
            doctorId: {
              type: 'string',
              format: 'uuid',
              description: 'Doctor ID',
            },
          },
        },
        body: {
          type: 'object',
          required: [
            'availableFromWeekDay',
            'availableToWeekDay',
            'availableFromTime',
            'availableToTime',
          ],
          properties: {
            availableFromWeekDay: {
              type: 'number',
              minimum: 0,
              maximum: 6,
              description: 'Starting day of the week (0=Sunday, 6=Saturday)',
            },
            availableToWeekDay: {
              type: 'number',
              minimum: 0,
              maximum: 6,
              description: 'Ending day of the week (0=Sunday, 6=Saturday)',
            },
            availableFromTime: {
              type: 'string',
              pattern: '^\\d{2}:\\d{2}:\\d{2}$',
              description: 'Starting time in HH:mm:ss format',
            },
            availableToTime: {
              type: 'string',
              pattern: '^\\d{2}:\\d{2}:\\d{2}$',
              description: 'Ending time in HH:mm:ss format',
            },
          },
        },
        response: {
          201: {
            type: 'object',
            properties: {
              id: { type: 'string', format: 'uuid' },
              doctorId: { type: 'string', format: 'uuid' },
              availableFromWeekDay: { type: 'number' },
              availableToWeekDay: { type: 'number' },
              availableFromTime: { type: 'string', description: 'Formatted time: "14h30"' },
              availableToTime: { type: 'string', description: 'Formatted time: "18h00"' },
              createdAt: { type: 'string', format: 'date-time' },
              updatedAt: { type: 'string', format: 'date-time' },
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
      return scheduleController.create(request, reply);
    }
  );
}

