import type { Paise } from '@thuli/types';

const inrWholeFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

const inrDecimalFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formats integer paise to INR string (e.g. 25000 -> "₹250").
 */
export function formatPaise(paise: Paise): string {
  const safePaise = Number.isFinite(paise) ? Math.round(paise) : 0;
  const rupees = safePaise / 100;
  if (safePaise % 100 === 0) {
    return `₹${inrWholeFormatter.format(rupees)}`;
  }
  return `₹${inrDecimalFormatter.format(rupees)}`;
}

/**
 * Formats an ISO timestamp for readable display in confirmation & tracking views.
 */
export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return date.toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}
