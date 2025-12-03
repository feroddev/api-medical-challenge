import { FastifyReply, FastifyRequest } from 'fastify';
import { AppError } from './app-error';
import { ZodError } from 'zod';

export function errorHandler(
  error: Error & { statusCode?: number; validation?: Array<{ instancePath: string; message: string }> },
  request: FastifyRequest,
  reply: FastifyReply
) {
  if (error instanceof AppError) {
    return reply.status(error.statusCode).send({
      error: {
        message: error.message,
        statusCode: error.statusCode,
      },
    });
  }

  if (error instanceof ZodError) {
    return reply.status(400).send({
      error: {
        message: 'Validation error',
        statusCode: 400,
        details: error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
        })),
      },
    });
  }

  if (error.validation) {
    return reply.status(400).send({
      error: {
        message: 'Validation error',
        statusCode: 400,
        details: error.validation.map((err) => ({
          field: err.instancePath || 'body',
          message: err.message,
        })),
      },
    });
  }

  request.log.error(error);

  return reply.status(error.statusCode || 500).send({
    error: {
      message: error.statusCode === 404 ? 'Route not found' : 'Internal server error',
      statusCode: error.statusCode || 500,
    },
  });
}

