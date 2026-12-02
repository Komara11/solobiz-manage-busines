const MONTHS_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
] as const;

/**
 * Formats an integer IDR amount using dot thousand separators (e.g. Rp18.750.000)
 * without relying on platform Intl edge cases across Android Hermes builds.
 */
export function formatIDR(amount: number): string {
  const rounded = Math.round(amount);
  const isNegative = rounded < 0;
  const digits = Math.abs(rounded).toString();
  const formatted = digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${isNegative ? '-' : ''}Rp${formatted}`;
}

/**
 * Formats compact IDR values for chart axes and summary badges (e.g. Rp4,5 jt).
 */
export function formatCompactIDR(amount: number): string {
  const abs = Math.abs(Math.round(amount));
  const prefix = amount < 0 ? '-' : '';

  if (abs >= 1_000_000_000) {
    const val = (abs / 1_000_000_000).toFixed(1).replace(/\.0$/, '').replace('.', ',');
    return `${prefix}Rp${val} M`;
  }
  if (abs >= 1_000_000) {
    const val = (abs / 1_000_000).toFixed(1).replace(/\.0$/, '').replace('.', ',');
    return `${prefix}Rp${val} jt`;
  }
  if (abs >= 1_000) {
    const val = Math.round(abs / 1_000);
    return `${prefix}Rp${val} rb`;
  }
  return `${prefix}Rp${abs}`;
}

/**
 * Formats an ISO date string (YYYY-MM-DD or full ISO timestamp) into Indonesian short date.
 */
export function formatShortDate(isoDate: string): string {
  const datePart = isoDate.slice(0, 10);
  const parts = datePart.split('-');
  if (parts.length !== 3) {
    return isoDate;
  }

  const year = parts[0];
  const monthIndex = Number(parts[1]) - 1;
  const day = parts[2].padStart(2, '0');
  const monthName = MONTHS_ID[monthIndex];

  if (!monthName) {
    return isoDate;
  }

  return `${day} ${monthName} ${year}`;
}

/**
 * Extracts up to 2 uppercase initials from a name or email address.
 */
export function getInitials(nameOrEmail: string): string {
  const trimmed = nameOrEmail.trim();
  if (!trimmed) {
    return 'SB';
  }

  const base = trimmed.includes('@') ? trimmed.split('@')[0] : trimmed;
  const words = base
    .replace(/[._-]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }

  return base.slice(0, 2).toUpperCase();
}
