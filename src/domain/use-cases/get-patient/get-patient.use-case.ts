import { PatientRepository } from '../../../infrastructure/repositories/patient.repository';
import { NotFoundError } from '../../../presentation/errors/app-error';
import { PatientWithAppointments } from './types/get-patient.types';
import { PaginationParams } from '../../../infrastructure/utils/pagination';

export class GetPatientUseCase {
  constructor(private patientRepository: PatientRepository) {}

  async execute(patientId: string, pagination?: PaginationParams): Promise<PatientWithAppointments> {
    const result = await this.patientRepository.findByIdWithAppointments(patientId, pagination);

    if (!result) {
      throw new NotFoundError('Patient not found');
    }

    return result;
  }
}

