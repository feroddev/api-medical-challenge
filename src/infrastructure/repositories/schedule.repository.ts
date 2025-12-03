import { PrismaClient } from '@prisma/client';

export class ScheduleRepository {
  constructor(private prisma: PrismaClient) {}

  async findByDoctorId(doctorId: string) {
    return this.prisma.schedule.findMany({
      where: { doctorId },
    });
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
}
