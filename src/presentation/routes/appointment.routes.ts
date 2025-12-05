import { FastifyInstance } from 'fastify';
import { AppointmentController } from '../controllers/appointment.controller';
import { CreateAppointmentUseCase } from '../../domain/use-cases/create-appointment/create-appointment.use-case';
import { CancelAppointmentUseCase } from '../../domain/use-cases/cancel-appointment/cancel-appointment.use-case';
import { AppointmentRepository } from '../../infrastructure/repositories/appointment.repository';
import { PatientRepository } from '../../infrastructure/repositories/patient.repository';
import { DoctorRepository } from '../../infrastructure/repositories/doctor.repository';
import { ScheduleRepository } from '../../infrastructure/repositories/schedule.repository';
import { EmailService } from '../../infrastructure/services/email.service';
import { prisma } from '../../config/database';

export async function appointmentRoutes(fastify: FastifyInstance) {
  const appointmentRepository = new AppointmentRepository(prisma);
  const patientRepository = new PatientRepository(prisma);
  const doctorRepository = new DoctorRepository(prisma);
  const scheduleRepository = new ScheduleRepository(prisma);
  const emailService = new EmailService();
  const createAppointmentUseCase = new CreateAppointmentUseCase(
    appointmentRepository,
    patientRepository,
    doctorRepository,
    scheduleRepository,
    emailService
  );
  const cancelAppointmentUseCase = new CancelAppointmentUseCase(appointmentRepository);
  const appointmentController = new AppointmentController(
    createAppointmentUseCase,
    cancelAppointmentUseCase,
    appointmentRepository
  );

  fastify.get(
    '/appointments',
    {
      schema: {
        tags: ['appointments'],
        description: 'List all appointments with pagination',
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
                    patientId: { type: 'string', format: 'uuid' },
                    doctorId: { type: 'string', format: 'uuid' },
                    date: { type: 'string', description: 'Formatted date: "9 de Set, 2025"' },
                    hora: { type: 'string', description: 'Formatted time: "14h30"' },
                    status: {
                      type: 'string',
                      enum: ['AGENDADO', 'EM_CONSULTA', 'FINALIZADO', 'CANCELADO'],
                    },
                    patient: {
                      type: 'object',
                      properties: {
                        id: { type: 'string', format: 'uuid' },
                        fullName: { type: 'string' },
                        email: { type: 'string', format: 'email' },
                      },
                    },
                    doctor: {
                      type: 'object',
                      properties: {
                        id: { type: 'string', format: 'uuid' },
                        name: { type: 'string' },
                        specialty: { type: 'string' },
                        consultationFee: {
                          type: 'string',
                          description: 'Formatted price: "R$ 100,00"',
                        },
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
        },
      },
    },
    async (request, reply) => {
      return appointmentController.list(request, reply);
    }
  );

  fastify.post(
    '/appointments',
    {
      schema: {
        tags: ['appointments'],
        description: 'Create a new appointment',
        body: {
          type: 'object',
          required: ['patientId', 'doctorId', 'date', 'time'],
          properties: {
            patientId: {
              type: 'string',
              format: 'uuid',
              description: 'Patient ID',
            },
            doctorId: {
              type: 'string',
              format: 'uuid',
              description: 'Doctor ID',
            },
            date: {
              type: 'string',
              pattern: '^\\d{4}-\\d{2}-\\d{2}$',
              description: 'Appointment date in YYYY-MM-DD format',
            },
            time: {
              type: 'string',
              pattern: '^\\d{2}:\\d{2}:\\d{2}$',
              description: 'Appointment time in HH:mm:ss format',
            },
          },
        },
        response: {
          201: {
            type: 'object',
            properties: {
              id: { type: 'string', format: 'uuid' },
              patientId: { type: 'string', format: 'uuid' },
              doctorId: { type: 'string', format: 'uuid' },
              date: { type: 'string', description: 'Formatted date: "9 de Set, 2025"' },
              hora: { type: 'string', description: 'Formatted time: "14h30"' },
              status: {
                type: 'string',
                enum: ['AGENDADO', 'EM_CONSULTA', 'FINALIZADO', 'CANCELADO'],
              },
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
      return appointmentController.create(request, reply);
    }
  );

  fastify.patch(
    '/appointments/:appointmentId/cancel',
    {
      schema: {
        tags: ['appointments'],
        description: 'Cancel an appointment',
        params: {
          type: 'object',
          required: ['appointmentId'],
          properties: {
            appointmentId: {
              type: 'string',
              format: 'uuid',
              description: 'Appointment ID',
            },
          },
        },
        response: {
          200: {
            type: 'object',
            properties: {
              id: { type: 'string', format: 'uuid' },
              patientId: { type: 'string', format: 'uuid' },
              doctorId: { type: 'string', format: 'uuid' },
              date: { type: 'string', description: 'Formatted date: "9 de Set, 2025"' },
              hora: { type: 'string', description: 'Formatted time: "14h30"' },
              status: {
                type: 'string',
                enum: ['AGENDADO', 'EM_CONSULTA', 'FINALIZADO', 'CANCELADO'],
              },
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
        },
      },
    },
    async (request, reply) => {
      return appointmentController.cancel(request, reply);
    }
  );
}
