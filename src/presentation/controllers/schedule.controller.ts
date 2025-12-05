import { FastifyReply, FastifyRequest } from 'fastify';
import { CreateScheduleUseCase } from '../../domain/use-cases/create-schedule/create-schedule.use-case';
import { createScheduleSchema } from '../schemas/schedule.schema';
import { formatTime } from '../../infrastructure/utils/date-formatter';

interface DoctorParams {
  doctorId: string;
}

export class ScheduleController {
  constructor(private createScheduleUseCase: CreateScheduleUseCase) {}

  async create(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as DoctorParams;
    const { doctorId } = params;

    const validatedData = createScheduleSchema.parse(request.body);

    const schedule = await this.createScheduleUseCase.execute(doctorId, validatedData);

    return reply.status(201).send({
      id: schedule.id,
      doctorId: schedule.doctorId,
      availableFromWeekDay: schedule.availableFromWeekDay,
      availableToWeekDay: schedule.availableToWeekDay,
      availableFromTime: formatTime(schedule.availableFromTime),
      availableToTime: formatTime(schedule.availableToTime),
      createdAt: schedule.createdAt,
      updatedAt: schedule.updatedAt,
    });
  }
}

