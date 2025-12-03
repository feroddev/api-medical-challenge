import { ScheduleRepository, Schedule } from '../../../infrastructure/repositories/schedule.repository';
import { DoctorRepository } from '../../../infrastructure/repositories/doctor.repository';
import { ConflictError, NotFoundError } from '../../../presentation/errors/app-error';
import { CreateScheduleUseCaseInput } from './types/create-schedule.types';

export class CreateScheduleUseCase {
  constructor(
    private scheduleRepository: ScheduleRepository,
    private doctorRepository: DoctorRepository
  ) {}

  async execute(doctorId: string, data: CreateScheduleUseCaseInput): Promise<Schedule> {
    // Validar se médico existe
    const doctor = await this.doctorRepository.findById(doctorId);
    if (!doctor) {
      throw new NotFoundError('Doctor not found');
    }

    // Verificar se há conflito com agendas existentes
    const hasConflict = await this.scheduleRepository.checkScheduleConflict(doctorId, data);

    if (hasConflict) {
      throw new ConflictError(
        'The doctor already has a schedule that overlaps with the requested time period'
      );
    }

    // Criar agenda
    const schedule = await this.scheduleRepository.create(doctorId, data);

    return schedule;
  }
}

