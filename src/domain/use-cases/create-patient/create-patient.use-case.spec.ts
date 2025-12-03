import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CreatePatientUseCase } from './create-patient.use-case';
import { PatientRepository } from '../../../infrastructure/repositories/patient.repository';
import { Patient } from '../../entities/patient.entity';
import { ConflictError } from '../../../presentation/errors/app-error';

describe('CreatePatientUseCase', () => {
  let createPatientUseCase: CreatePatientUseCase;
  let patientRepository: PatientRepository;

  beforeEach(() => {
    patientRepository = {
      findByEmail: vi.fn(),
      create: vi.fn(),
    } as unknown as PatientRepository;

    createPatientUseCase = new CreatePatientUseCase(patientRepository);
  });

  describe('execute', () => {
    it('deve criar um paciente quando o email não existe', async () => {
      const patientData = {
        fullName: 'João Silva',
        email: 'joao@example.com',
        phone: '11987654321',
      };

      const createdPatient = new Patient(
        '123e4567-e89b-12d3-a456-426614174000',
        patientData.fullName,
        patientData.email,
        patientData.phone,
        new Date(),
        new Date()
      );

      vi.mocked(patientRepository.findByEmail).mockResolvedValue(null);
      vi.mocked(patientRepository.create).mockResolvedValue(createdPatient);

      const result = await createPatientUseCase.execute(patientData);

      expect(patientRepository.findByEmail).toHaveBeenCalledWith(patientData.email);
      expect(patientRepository.create).toHaveBeenCalledWith(patientData);
      expect(result).toEqual(createdPatient);
    });

    it('deve lançar ConflictError quando o email já existe', async () => {
      const patientData = {
        fullName: 'João Silva',
        email: 'joao@example.com',
        phone: '11987654321',
      };

      const existingPatient = new Patient(
        '123e4567-e89b-12d3-a456-426614174000',
        'Maria Santos',
        patientData.email,
        '11987654322',
        new Date(),
        new Date()
      );

      vi.mocked(patientRepository.findByEmail).mockResolvedValue(existingPatient);

      await expect(createPatientUseCase.execute(patientData)).rejects.toThrow(
        ConflictError
      );
      await expect(createPatientUseCase.execute(patientData)).rejects.toThrow(
        'Patient with this email already exists'
      );

      expect(patientRepository.findByEmail).toHaveBeenCalledWith(patientData.email);
      expect(patientRepository.create).not.toHaveBeenCalled();
    });

    it('deve criar paciente com dados válidos diferentes', async () => {
      const patientData = {
        fullName: 'Maria Santos',
        email: 'maria@example.com',
        phone: '11987654322',
      };

      const createdPatient = new Patient(
        '987e6543-e21b-43d2-b654-321987654321',
        patientData.fullName,
        patientData.email,
        patientData.phone,
        new Date(),
        new Date()
      );

      vi.mocked(patientRepository.findByEmail).mockResolvedValue(null);
      vi.mocked(patientRepository.create).mockResolvedValue(createdPatient);

      const result = await createPatientUseCase.execute(patientData);

      expect(result.fullName).toBe(patientData.fullName);
      expect(result.email).toBe(patientData.email);
      expect(result.phone).toBe(patientData.phone);
      expect(result.id).toBeDefined();
    });
  });
});

