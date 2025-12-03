import { PrismaClient } from '@prisma/client';
import { CreateScheduleInput } from '../../presentation/schemas/schedule.schema';

export interface Schedule {
  id: string;
  doctorId: string;
  availableFromWeekDay: number;
  availableToWeekDay: number;
  availableFromTime: string;
  availableToTime: string;
  createdAt: Date;
  updatedAt: Date;
}

export class ScheduleRepository {
  constructor(private prisma: PrismaClient) {}

  async findByDoctorId(doctorId: string): Promise<Schedule[]> {
    const schedules = await this.prisma.schedule.findMany({
      where: { doctorId },
    });

    return schedules.map((schedule) => ({
      id: schedule.id,
      doctorId: schedule.doctorId,
      availableFromWeekDay: schedule.availableFromWeekDay,
      availableToWeekDay: schedule.availableToWeekDay,
      availableFromTime: schedule.availableFromTime,
      availableToTime: schedule.availableToTime,
      createdAt: schedule.createdAt,
      updatedAt: schedule.updatedAt,
    }));
  }

  async create(doctorId: string, data: CreateScheduleInput): Promise<Schedule> {
    const schedule = await this.prisma.schedule.create({
      data: {
        doctorId,
        availableFromWeekDay: data.availableFromWeekDay,
        availableToWeekDay: data.availableToWeekDay,
        availableFromTime: data.availableFromTime,
        availableToTime: data.availableToTime,
      },
    });

    return {
      id: schedule.id,
      doctorId: schedule.doctorId,
      availableFromWeekDay: schedule.availableFromWeekDay,
      availableToWeekDay: schedule.availableToWeekDay,
      availableFromTime: schedule.availableFromTime,
      availableToTime: schedule.availableToTime,
      createdAt: schedule.createdAt,
      updatedAt: schedule.updatedAt,
    };
  }

  async checkDoctorAvailability(doctorId: string, weekDay: number, time: string): Promise<boolean> {
    const schedules = await this.prisma.schedule.findMany({
      where: { doctorId },
    });

    if (schedules.length === 0) {
      return false;
    }

    return schedules.some((schedule) => {
      const isDayInRange =
        weekDay >= schedule.availableFromWeekDay && weekDay <= schedule.availableToWeekDay;

      if (!isDayInRange) {
        return false;
      }

      const [scheduleHour, scheduleMinute] = schedule.availableFromTime.split(':').map(Number);
      const [scheduleEndHour, scheduleEndMinute] = schedule.availableToTime.split(':').map(Number);
      const [requestHour, requestMinute] = time.split(':').map(Number);

      const scheduleStartMinutes = scheduleHour * 60 + scheduleMinute;
      const scheduleEndMinutes = scheduleEndHour * 60 + scheduleEndMinute;
      const requestMinutes = requestHour * 60 + requestMinute;

      return requestMinutes >= scheduleStartMinutes && requestMinutes <= scheduleEndMinutes;
    });
  }

  /**
   * Verifica se há conflito entre duas agendas
   * Duas agendas se cruzam quando:
   * 1. Há sobreposição de dias da semana E
   * 2. Há sobreposição de horários
   */
  private checkScheduleOverlap(
    schedule1: {
      availableFromWeekDay: number;
      availableToWeekDay: number;
      availableFromTime: string;
      availableToTime: string;
    },
    schedule2: {
      availableFromWeekDay: number;
      availableToWeekDay: number;
      availableFromTime: string;
      availableToTime: string;
    }
  ): boolean {
    // Verificar sobreposição de dias da semana
    const daysOverlap =
      schedule1.availableFromWeekDay <= schedule2.availableToWeekDay &&
      schedule1.availableToWeekDay >= schedule2.availableFromWeekDay;

    if (!daysOverlap) {
      return false;
    }

    // Verificar sobreposição de horários
    const [schedule1FromHour, schedule1FromMinute] = schedule1.availableFromTime
      .split(':')
      .map(Number);
    const [schedule1ToHour, schedule1ToMinute] = schedule1.availableToTime.split(':').map(Number);
    const [schedule2FromHour, schedule2FromMinute] = schedule2.availableFromTime
      .split(':')
      .map(Number);
    const [schedule2ToHour, schedule2ToMinute] = schedule2.availableToTime.split(':').map(Number);

    const schedule1StartMinutes = schedule1FromHour * 60 + schedule1FromMinute;
    const schedule1EndMinutes = schedule1ToHour * 60 + schedule1ToMinute;
    const schedule2StartMinutes = schedule2FromHour * 60 + schedule2FromMinute;
    const schedule2EndMinutes = schedule2ToHour * 60 + schedule2ToMinute;

    // Verificar se os horários se sobrepõem
    const timesOverlap =
      schedule1StartMinutes < schedule2EndMinutes && schedule1EndMinutes > schedule2StartMinutes;

    return timesOverlap;
  }

  async checkScheduleConflict(
    doctorId: string,
    newSchedule: CreateScheduleInput
  ): Promise<boolean> {
    const existingSchedules = await this.findByDoctorId(doctorId);

    return existingSchedules.some((existingSchedule) =>
      this.checkScheduleOverlap(existingSchedule, newSchedule)
    );
  }
}
