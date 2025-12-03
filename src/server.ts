import Fastify from 'fastify';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import scalarApiReference from '@scalar/fastify-api-reference';
import { prisma } from './config/database';
import { env } from './config/env';
import { errorHandler } from './presentation/errors/error-handler';
import { patientRoutes } from './presentation/routes/patient.routes';
import { appointmentRoutes } from './presentation/routes/appointment.routes';
import { scheduleRoutes } from './presentation/routes/schedule.routes';
import { doctorRoutes } from './presentation/routes/doctor.routes';

const fastify = Fastify({
  logger: true,
});

// Swagger configuration
fastify.register(swagger, {
  openapi: {
    info: {
      title: 'Medical Appointment API',
      description: 'API para agendamento de consultas médicas',
      version: '1.0.0',
    },
    servers: [
      {
        url: `http://localhost:${env.PORT}`,
        description: 'Development server',
      },
    ],
    tags: [
      { name: 'patients', description: 'Endpoints relacionados a pacientes' },
      { name: 'doctors', description: 'Endpoints relacionados a médicos' },
      { name: 'schedules', description: 'Endpoints relacionados a agendas' },
      {
        name: 'appointments',
        description: 'Endpoints relacionados a agendamentos',
      },
    ],
  },
});

// Swagger UI
fastify.register(swaggerUi, {
  routePrefix: '/docs',
  uiConfig: {
    docExpansion: 'list',
    deepLinking: false,
  },
  staticCSP: true,
  transformStaticCSP: (header: string) => header,
});

// Scalar API Reference
fastify.register(scalarApiReference, {
  routePrefix: '/api-reference',
  configuration: {
    theme: 'default',
  },
});

fastify.setErrorHandler(errorHandler);

fastify.register(patientRoutes);
fastify.register(appointmentRoutes);
fastify.register(scheduleRoutes);
fastify.register(doctorRoutes);

fastify.get('/health', async () => {
  return { status: 'ok', timestamp: new Date().toISOString() };
});

const start = async () => {
  try {
    await fastify.listen({ port: env.PORT, host: env.HOST });
    fastify.log.info(`Server listening on http://${env.HOST}:${env.PORT}`);
    fastify.log.info(`Swagger UI available at http://${env.HOST}:${env.PORT}/docs`);
    fastify.log.info(
      `Scalar API Reference available at http://${env.HOST}:${env.PORT}/api-reference`
    );
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

// Graceful shutdown
const shutdown = async () => {
  try {
    await fastify.close();
    await prisma.$disconnect();
    process.exit(0);
  } catch (error) {
    fastify.log.error(error);
    process.exit(1);
  }
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

start();
