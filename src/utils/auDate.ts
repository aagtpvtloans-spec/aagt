const AU_DATE = /^(\d{2})\/(\d{2})\/(\d{4})$/;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export const AU_DATE_PLACEHOLDER = 'DD/MM/YYYY';

const brisbaneParts = (now: Date) =>
  new Intl.DateTimeFormat('en-AU', {
    timeZone: 'Australia/Brisbane',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);

const part = (parts: Intl.DateTimeFormatPart[], type: Intl.DateTimeFormatPartTypes) =>
  parts.find((item) => item.type === type)?.value ?? '';

export function todayAuDate(now = new Date()): string {
  const parts = brisbaneParts(now);
  return `${part(parts, 'day')}/${part(parts, 'month')}/${part(parts, 'year')}`;
}

export function brisbaneAuTimestamp(now = new Date()): string {
  const parts = brisbaneParts(now);
  return `${part(parts, 'day')}/${part(parts, 'month')}/${part(parts, 'year')} ${part(parts, 'hour')}:${part(parts, 'minute')}`;
}

export function maskAuDate(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export function parseAuDate(value: string): { day: string; month: string; year: string } | null {
  const trimmed = value.trim();
  const au = AU_DATE.exec(trimmed);
  const iso = ISO_DATE.exec(trimmed);
  const day = au?.[1] ?? iso?.[3];
  const month = au?.[2] ?? iso?.[2];
  const year = au?.[3] ?? iso?.[1];
  if (!day || !month || !year) return null;

  const dayNum = Number(day);
  const monthNum = Number(month);
  const yearNum = Number(year);
  const utc = new Date(Date.UTC(yearNum, monthNum - 1, dayNum));
  if (
    utc.getUTCFullYear() !== yearNum ||
    utc.getUTCMonth() !== monthNum - 1 ||
    utc.getUTCDate() !== dayNum
  ) {
    return null;
  }
  return { day, month, year };
}

export function toAuDate(value: string): string {
  const parsed = parseAuDate(value);
  if (!parsed) return value;
  return `${parsed.day}/${parsed.month}/${parsed.year}`;
}

export function isCompleteAuDate(value: string): boolean {
  const trimmed = value.trim();
  return AU_DATE.test(trimmed) && parseAuDate(trimmed) !== null;
}
