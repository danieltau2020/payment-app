import { format, parseISO, isValid } from 'date-fns';

export const formatCurrency = (amount, currency = 'PGK') => {
  if (amount === null || amount === undefined || isNaN(amount)) return 'K0.00';
  const num = Number(amount);
  return `K${num.toLocaleString('en-PG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export const formatDate = (date, fmt = 'dd MMM yyyy') => {
  if (!date) return '—';
  try {
    const d = typeof date === 'string' ? parseISO(date) : date;
    return isValid(d) ? format(d, fmt) : '—';
  } catch {
    return '—';
  }
};

export const formatDateTime = (date) => {
  return formatDate(date, 'dd MMM yyyy HH:mm');
};

export const formatNumber = (num) => {
  if (num === null || num === undefined) return '0';
  return Number(num).toLocaleString('en-PG');
};

export const formatAccountNumber = (num) => {
  if (!num) return '—';
  return String(num).replace(/\s+/g, '');
};

export const truncate = (str, len = 40) => {
  if (!str) return '';
  return str.length > len ? str.substring(0, len) + '...' : str;
};

export const getInitials = (name) => {
  if (!name) return '';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);
};