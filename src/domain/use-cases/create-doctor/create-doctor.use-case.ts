import { DoctorRepository, Doctor } from '../../../infrastructure/repositories/doctor.repository';
import { CreateDoctorUseCaseInput } from './types/create-doctor.types';

export class CreateDoctorUseCase {
  constructor(private doctorRepository: DoctorRepository) {}

  async execute(data: CreateDoctorUseCaseInput): Promise<Doctor> {
    const doctor = await this.doctorRepository.create(data);

    return doctor;
  }
}

