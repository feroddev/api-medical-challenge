import { AppointmentStatus } from '../../types/appointment-status.enum';

export class Appointment {
  constructor(
    public id: string,
    public patientId: string,
    public doctorId: string,
    public date: Date,
    public time: string,
    public status: AppointmentStatus,
    public createdAt: Date,
    public updatedAt: Date
  ) {}

  static fromPrisma(data: {
    id: string;
    patientId: string;
    doctorId: string;
    date: Date;
    time: string;
    status: AppointmentStatus;
    createdAt: Date;
    updatedAt: Date;
  }): Appointment {
    return new Appointment(
      data.id,
      data.patientId,
      data.doctorId,
      data.date,
      data.time,
      data.status,
      data.createdAt,
      data.updatedAt
    );
  }
}
