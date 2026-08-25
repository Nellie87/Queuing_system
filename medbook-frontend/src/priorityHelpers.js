export const PRIORITY_STYLES = {
  Emergency: { color: '#B23A1A', bg: '#FDECE6', label: 'Emergency' },
  Priority:  { color: '#93650A', bg: '#FCF1DC', label: 'Priority' },
  Normal:    { color: '#2F5A76', bg: '#E9F1F6', label: 'Normal' },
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
  if (minutes < 60) return `${minutes}m`;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins === 0 ? `${hrs}h` : `${hrs}h ${mins}m`;
}

export function escalationNote(customer) {
  if (customer.original_priority === customer.effective_priority) return null;
  return `Escalated from ${customer.original_priority}`;
}