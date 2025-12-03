import { z } from 'zod';

export const createScheduleSchema = z.object({
  availableFromWeekDay: z
    .number()
    .int()
    .min(0, 'Week day must be between 0 (Sunday) and 6 (Saturday)')
    .max(6, 'Week day must be between 0 (Sunday) and 6 (Saturday)'),
  availableToWeekDay: z
    .number()
    .int()
    .min(0, 'Week day must be between 0 (Sunday) and 6 (Saturday)')
    .max(6, 'Week day must be between 0 (Sunday) and 6 (Saturday)'),
  availableFromTime: z.string().regex(/^\d{2}:\d{2}:\d{2}$/, 'Time must be in HH:mm:ss format'),
  availableToTime: z.string().regex(/^\d{2}:\d{2}:\d{2}$/, 'Time must be in HH:mm:ss format'),
}).refine(
  (data) => data.availableFromWeekDay <= data.availableToWeekDay,
  {
    message: 'availableFromWeekDay must be less than or equal to availableToWeekDay',
    path: ['availableFromWeekDay'],
  }
).refine(
  (data) => {
    const [fromHour, fromMinute] = data.availableFromTime.split(':').map(Number);
    const [toHour, toMinute] = data.availableToTime.split(':').map(Number);
    const fromMinutes = fromHour * 60 + fromMinute;
    const toMinutes = toHour * 60 + toMinute;
    return fromMinutes < toMinutes;
  },
  {
    message: 'availableFromTime must be before availableToTime',
    path: ['availableFromTime'],
  }
);

export type CreateScheduleInput = z.infer<typeof createScheduleSchema>;

