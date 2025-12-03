import { Appointment } from '../../entities/appointment.entity';
import { AppointmentRepository } from '../../../infrastructure/repositories/appointment.repository';
import { NotFoundError, ValidationError } from '../../../presentation/errors/app-error';
import { AppointmentStatus } from '../../../types/appointment-status.enum';

export class CancelAppointmentUseCase {
  constructor(private appointmentRepository: AppointmentRepository) {}

  async execute(appointmentId: string): Promise<Appointment> {
    const appointment = await this.appointmentRepository.findById(appointmentId);

    if (!appointment) {
      throw new NotFoundError('Appointment not found');
    }

    if (appointment.status === AppointmentStatus.CANCELADO) {
      throw new ValidationError('Appointment is already cancelled');
    }

    // Calcular data e hora da consulta combinando date e time
    const appointmentDateTime = new Date(appointment.date);
    const [hours, minutes, seconds] = appointment.time.split(':').map(Number);
    
    // Criar uma nova data com a data do agendamento e o horário específico
    const appointmentFullDateTime = new Date(
      appointmentDateTime.getFullYear(),
      appointmentDateTime.getMonth(),
      appointmentDateTime.getDate(),
      hours,
      minutes,
      seconds || 0
    );

    // Calcular data e hora atual
    const now = new Date();

    // Calcular diferença em milissegundos
    const differenceInMs = appointmentFullDateTime.getTime() - now.getTime();

    // Converter para horas (2 horas = 2 * 60 * 60 * 1000 ms)
    const twoHoursInMs = 2 * 60 * 60 * 1000;

    if (differenceInMs < twoHoursInMs) {
      throw new ValidationError(
        'It is no longer possible to cancel the appointment. Cancellation must be made at least 2 hours before the appointment time'
      );
    }

    // Atualizar status para CANCELADO
    const cancelledAppointment = await this.appointmentRepository.updateStatus(
      appointmentId,
      AppointmentStatus.CANCELADO
    );

    return cancelledAppointment;
  }
}

