import { FastifyReply, FastifyRequest } from 'fastify';
import { AppError } from './app-error';
import { ZodError } from 'zod';

export function errorHandler(
  error: Error,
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

  request.log.error(error);

  return reply.status(500).send({
    error: {
      message: 'Internal server error',
      statusCode: 500,
    },
  });
}

