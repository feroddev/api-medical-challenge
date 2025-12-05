import { Appointment } from '../../entities/appointment.entity';
import { AppointmentRepository } from '../../../infrastructure/repositories/appointment.repository';
import { DoctorRepository } from '../../../infrastructure/repositories/doctor.repository';
import { PatientRepository } from '../../../infrastructure/repositories/patient.repository';
import { ScheduleRepository } from '../../../infrastructure/repositories/schedule.repository';
import { EmailService } from '../../../infrastructure/services/email.service';
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from '../../../presentation/errors/app-error';
import { AppointmentStatus } from '../../../types/appointment-status.enum';
import { CreateAppointmentUseCaseInput } from './types/create-appointment.types';
import { formatCurrency } from '../../../infrastructure/utils/currency-formatter';
import { formatDate } from '../../../infrastructure/utils/date-formatter';

export class CreateAppointmentUseCase {
  constructor(
    private appointmentRepository: AppointmentRepository,
    private patientRepository: PatientRepository,
    private doctorRepository: DoctorRepository,
    private scheduleRepository: ScheduleRepository,
    private emailService: EmailService
  ) {}

  async execute(data: CreateAppointmentUseCaseInput): Promise<Appointment> {
    const appointmentDate = new Date(data.date + 'T00:00:00Z');
    const weekDay = appointmentDate.getUTCDay();

    // Validar se paciente existe
    const patient = await this.patientRepository.findById(data.patientId);
    if (!patient) {
      throw new NotFoundError('Patient not found');
    }

    // Validar se médico existe
    const doctor = await this.doctorRepository.findById(data.doctorId);
    if (!doctor) {
      throw new NotFoundError('Doctor not found');
    }

    // Validar disponibilidade do médico na agenda
    const isDoctorAvailable = await this.scheduleRepository.checkDoctorAvailability(
      data.doctorId,
      weekDay,
      data.time
    );

    if (!isDoctorAvailable) {
      throw new ValidationError('The doctor does not have availability for this day and time');
    }

    // Validar se já existe agendamento no mesmo dia/horário para o mesmo médico
    const existingAppointmentForDoctor = await this.appointmentRepository.findByDoctorDateTime(
      data.doctorId,
      appointmentDate,
      data.time
    );

    if (existingAppointmentForDoctor) {
      throw new ConflictError(
        'There is already an appointment scheduled for this doctor at this date and time'
      );
    }

    // Validar se o mesmo paciente já tem agendamento no mesmo dia/horário para outro médico
    const existingAppointmentForPatient = await this.appointmentRepository.findByPatientDateTime(
      data.patientId,
      appointmentDate,
      data.time
    );

    if (existingAppointmentForPatient) {
      throw new ConflictError(
        'The patient already has an appointment scheduled at this date and time with another doctor'
      );
    }

    // Criar agendamento
    const appointment = await this.appointmentRepository.create({
      ...data,
      status: AppointmentStatus.AGENDADO,
    });

    // Enviar email de confirmação
    const formattedDate = formatDate(appointmentDate);
    const formattedFee = formatCurrency(Number(doctor.consultationFee));

    await this.emailService.sendAppointmentConfirmation({
      patientName: patient.fullName,
      patientEmail: patient.email,
      doctorName: doctor.name,
      doctorSpecialty: doctor.specialty,
      clinicName: 'Clínica Médica',
      date: formattedDate,
      time: data.time,
      consultationFee: formattedFee,
    });

    return appointment;
  }
}
