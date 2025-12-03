import { Patient } from '../../entities/patient.entity';
import { PatientRepository } from '../../../infrastructure/repositories/patient.repository';
import { ConflictError } from '../../../presentation/errors/app-error';
import { CreatePatientInput } from './types/create-patient.types';

export class CreatePatientUseCase {
  constructor(private patientRepository: PatientRepository) {}

  async execute(data: CreatePatientInput): Promise<Patient> {
    const existingPatient = await this.patientRepository.findByEmail(data.email);

    if (existingPatient) {
      throw new ConflictError('Patient with this email already exists');
    }

    const patient = await this.patientRepository.create(data);

    return patient;
  }
}
