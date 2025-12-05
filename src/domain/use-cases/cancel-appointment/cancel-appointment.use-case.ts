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

    const appointmentDateTime = new Date(appointment.date);
    const [hours, minutes, seconds] = appointment.time.split(':').map(Number);
    
    const appointmentFullDateTime = new Date(
      Date.UTC(
        appointmentDateTime.getUTCFullYear(),
        appointmentDateTime.getUTCMonth(),
        appointmentDateTime.getUTCDate(),
        hours,
        minutes,
        seconds || 0
      )
    );

    const now = new Date();
    const differenceInMs = appointmentFullDateTime.getTime() - now.getTime();
    const twoHoursInMs = 2 * 60 * 60 * 1000;

    if (differenceInMs < twoHoursInMs) {
      throw new ValidationError(
        'It is no longer possible to cancel the appointment. Cancellation must be made at least 2 hours before the appointment time'
      );
    }

    const cancelledAppointment = await this.appointmentRepository.updateStatus(
      appointmentId,
      AppointmentStatus.CANCELADO
    );

    return cancelledAppointment;
  }
}

