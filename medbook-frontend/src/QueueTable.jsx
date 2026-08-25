import {
  PRIORITY_STYLES,
  STATUS_LABELS,
  TRANSITION_LABELS,
  formatWaitingTime,
  escalationNote,
  initials,
} from './priorityHelpers';

const ALLOWED_TRANSITIONS = {
  Waiting: ['Being Served', 'Cancelled'],
  'Being Served': ['Completed', 'Waiting'],
  Completed: [],
  Cancelled: [],
};

export default function QueueTable({ customers, onStatusChange }) {
  if (customers.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon" aria-hidden="true">
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
            <rect x="6" y="14" width="24" height="14" rx="3" stroke="currentColor" strokeWidth="2" />
            <path d="M10 14V11a8 8 0 0 1 16 0v3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
        <strong>No one is waiting</strong>
        <p>Add a customer above to start the queue.</p>
      </div>
    );
  }

  return (
    <div className="queue-list">
      {customers.map((c, i) => {
        const style = PRIORITY_STYLES[c.effective_priority] ?? PRIORITY_STYLES.Normal;
        const note = escalationNote(c);
        const accent = style.color;

        return (
          <div
            className={`queue-card priority-${(c.effective_priority || 'Normal').toLowerCase()}`}
            key={c.id}
            style={{ '--accent': accent }}
          >
            <div className="queue-card-left">
              <span className="queue-position">{i + 1}</span>
              <span className="avatar" style={{ background: style.bg, color: style.color }}>
                {initials(c.name)}
              </span>
              <div className="queue-identity">
                <div className="queue-name">{c.name}</div>
                <div className="queue-meta">
                  {c.service_required} · waiting {formatWaitingTime(c.waiting_minutes)}
                  {note && <span className="escalation"> · {note}</span>}
                </div>
              </div>
            </div>
            <div className="queue-card-tags">
              <span className="badge" style={{ background: style.bg, color: style.color }}>
                {style.label}
              </span>
              <span className={`status-pill ${c.status === 'Being Served' ? 'status-being-served' : ''}`}>
                {STATUS_LABELS[c.status]}
              </span>
            </div>
            <div className="queue-card-actions">
              {ALLOWED_TRANSITIONS[c.status]?.map((next) => (
                <button
                  key={next}
                  className={next === 'Cancelled' ? 'danger' : next === 'Being Served' ? 'primary' : ''}
                  onClick={() => onStatusChange(c.id, next)}
                >
                  {TRANSITION_LABELS[next]}
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
