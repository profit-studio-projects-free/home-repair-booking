import { format, parse } from 'date-fns';

export const currency = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

export const formatDuration = (minutes: number) => {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (m === 0) return `${h} hr`;
  return `${h} hr ${m} min`;
};

// "HH:mm:ss" -> "9:00 AM"
export const prettyTime = (time: string) => {
  if (!time) return '';
  const t = time.length === 5 ? `${time}:00` : time;
  const d = parse(t, 'HH:mm:ss', new Date());
  if (isNaN(d.getTime())) return time;
  return format(d, 'h:mm a');
};

// Date -> "YYYY-MM-DD"
export const toDateKey = (d: Date) => format(d, 'yyyy-MM-dd');

// Date -> "HH:mm:ss"
export const toTimeKey = (d: Date) => format(d, 'HH:mm:ss');

// "YYYY-MM-DD" -> friendly
export const prettyDate = (key: string) => {
  const d = parse(key, 'yyyy-MM-dd', new Date());
  if (isNaN(d.getTime())) return key;
  return format(d, 'EEEE, MMMM d, yyyy');
};

export const shortDate = (key: string) => {
  const d = parse(key, 'yyyy-MM-dd', new Date());
  if (isNaN(d.getTime())) return key;
  return format(d, 'MMM d, yyyy');
};

export const dayLabel = (weekday: number) =>
  ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][weekday] ?? '';

export const dayLabelShort = (weekday: number) =>
  ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][weekday] ?? '';
