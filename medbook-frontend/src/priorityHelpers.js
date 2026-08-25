export const PRIORITY_STYLES = {
  Emergency: { color: '#B42318', bg: '#FEF3F2', label: 'Emergency' },
  Priority:  { color: '#B54708', bg: '#FFFAEB', label: 'Priority' },
  Normal:    { color: '#175CD3', bg: '#EFF8FF', label: 'Normal' },
};

export const STATUS_LABELS = {
  Waiting: 'Waiting',
  'Being Served': 'Being served',
  Completed: 'Done',
  Cancelled: 'Cancelled',
};

// Plain-language button labels for each transition, keyed by target status.
export const TRANSITION_LABELS = {
  'Being Served': 'Start serving',
  Completed: 'Mark done',
  Cancelled: 'Cancel',
  Waiting: 'Put back in queue',
};

export function formatWaitingTime(minutes) {
  const minsTotal = Math.max(0, Math.floor(Number(minutes) || 0));
  if (minsTotal < 60) return `${minsTotal}m`;
  const hrs = Math.floor(minsTotal / 60);
  const mins = minsTotal % 60;
  return mins === 0 ? `${hrs}h` : `${hrs}h ${mins}m`;
}

export function localDateTimeValue(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function toIsoDateTime(localValue) {
  const parsed = new Date(localValue);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error('Enter a valid arrival time.');
  }
  return parsed.toISOString();
}

export function escalationNote(customer) {
  if (customer.original_priority === customer.effective_priority) return null;
  return `Escalated from ${customer.original_priority}`;
}

export function initials(name) {
  return String(name || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || '?';
}
