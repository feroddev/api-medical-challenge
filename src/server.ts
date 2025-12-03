import Fastify from 'fastify';
import { PrismaClient } from '@prisma/client';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import scalarApiReference from '@scalar/fastify-api-reference';

const prisma = new PrismaClient();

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
        url: `http://localhost:${process.env.PORT || 3000}`,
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
  transformStaticCSP: (header) => header,
});

// Scalar API Reference
fastify.register(scalarApiReference, {
  routePrefix: '/api-reference',
  configuration: {
    theme: 'default',
  },
});

// Health check
fastify.get('/health', async () => {
  return { status: 'ok', timestamp: new Date().toISOString() };
});

const start = async () => {
  try {
    const port = Number(process.env.PORT) || 3000;
    const host = process.env.HOST || '0.0.0.0';

    await fastify.listen({ port, host });
    console.log(`Server listening on http://${host}:${port}`);
    console.log(`Swagger UI available at http://${host}:${port}/docs`);
    console.log(
      `Scalar API Reference available at http://${host}:${port}/api-reference`
    );
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  await fastify.close();
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await fastify.close();
  await prisma.$disconnect();
  process.exit(0);
});

start();

