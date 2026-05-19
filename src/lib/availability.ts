import { addMinutes, format } from 'date-fns';
import type { Appointment, BlockedDate, BusinessHours, BusinessSettings, Service } from '../types/database';
import { toDateKey, toTimeKey } from './format';

export interface Slot {
  start: Date;
  end: Date;
  label: string;
}

interface BuildSlotsArgs {
  date: Date;
  service: Service;
  hours: BusinessHours[];
  blockedDates: BlockedDate[];
  appointments: Appointment[];
  settings: BusinessSettings | null;
  now?: Date;
}

/**
 * Combine a YYYY-MM-DD date with HH:mm:ss into a real Date in local time.
 * Avoids passing string templates to format() and avoids Date() ISO ambiguity.
 */
export function combineDateAndTime(dateKey: string, timeKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  const t = (timeKey.length === 5 ? `${timeKey}:00` : timeKey).split(':').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1, t[0] ?? 0, t[1] ?? 0, t[2] ?? 0, 0);
}

export function buildAvailableSlots({
  date,
  service,
  hours,
  blockedDates,
  appointments,
  settings,
  now = new Date(),
}: BuildSlotsArgs): Slot[] {
  if (!service) return [];

  const dateKey = toDateKey(date);
  const weekday = date.getDay();

  // Blocked date
  if (blockedDates.some((b) => b.blocked_date === dateKey)) return [];

  // Hours for this weekday
  const dayHours = hours.find((h) => h.weekday === weekday);
  if (!dayHours || !dayHours.is_open) return [];

  const intervalMinutes = Math.max(5, settings?.slot_interval_minutes ?? 30);
  const noticeHours = Math.max(0, settings?.booking_notice_hours ?? 2);
  const earliestStart = addMinutes(now, noticeHours * 60);

  const dayStart = combineDateAndTime(dateKey, dayHours.start_time);
  const dayEnd = combineDateAndTime(dateKey, dayHours.end_time);

  // Existing non-cancelled appointments on same date
  const dayAppointments = appointments.filter(
    (a) => a.appointment_date === dateKey && a.status !== 'cancelled'
  );
  const busy = dayAppointments.map((a) => ({
    start: combineDateAndTime(a.appointment_date, a.start_time),
    end: combineDateAndTime(a.appointment_date, a.end_time),
  }));

  const slots: Slot[] = [];

  let cursor = new Date(dayStart);
  while (true) {
    const slotEnd = addMinutes(cursor, service.duration_minutes);
    if (slotEnd > dayEnd) break;
    if (cursor < earliestStart) {
      cursor = addMinutes(cursor, intervalMinutes);
      continue;
    }

    const overlaps = busy.some((b) => cursor < b.end && slotEnd > b.start);
    if (!overlaps) {
      slots.push({
        start: new Date(cursor),
        end: new Date(slotEnd),
        label: format(cursor, 'h:mm a'),
      });
    }
    cursor = addMinutes(cursor, intervalMinutes);
  }

  return slots;
}

export const slotToInsert = (slot: Slot) => ({
  appointment_date: toDateKey(slot.start),
  start_time: toTimeKey(slot.start),
  end_time: toTimeKey(slot.end),
});
