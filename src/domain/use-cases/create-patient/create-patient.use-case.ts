import { Patient } from '../../entities/patient.entity';
import { PatientRepository } from '../../../infrastructure/repositories/patient.repository';
import { ConflictError } from '../../../presentation/errors/app-error';

export class CreatePatientUseCase {
  constructor(private patientRepository: PatientRepository) {}

  async execute(data: {
    fullName: string;
    email: string;
    phone: string;
  }): Promise<Patient> {
    const existingPatient = await this.patientRepository.findByEmail(data.email);

    if (existingPatient) {
      throw new ConflictError('Patient with this email already exists');
    }

    const patient = await this.patientRepository.create(data);

    return patient;
  }
}

