import { PatientRepository } from '../../../infrastructure/repositories/patient.repository';
import { NotFoundError } from '../../../presentation/errors/app-error';
import { PatientWithAppointments } from './types/get-patient.types';

export class GetPatientUseCase {
  constructor(private patientRepository: PatientRepository) {}

  async execute(patientId: string): Promise<PatientWithAppointments> {
    const result = await this.patientRepository.findByIdWithAppointments(patientId);

    if (!result) {
      throw new NotFoundError('Patient not found');
    }

    return result;
  }
}

