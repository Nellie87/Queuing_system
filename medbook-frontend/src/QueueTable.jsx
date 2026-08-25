import {
  PRIORITY_STYLES,
  STATUS_LABELS,
  TRANSITION_LABELS,
  formatWaitingTime,
  escalationNote,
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
        No one is waiting right now. Add a customer above to get started.
      </div>
    );
  }

  return (
    <div>
      {customers.map((c, i) => {
        const style = PRIORITY_STYLES[c.effective_priority] ?? PRIORITY_STYLES.Normal;
        const note = escalationNote(c);

        return (
          <div className="queue-card" key={c.id}>
            <div className="queue-card-left">
              <span className="queue-position">{i + 1}</span>
              <div>
                <div className="queue-name">{c.name}</div>
                <div className="queue-meta">
                  {c.service_required} · waiting {formatWaitingTime(c.waiting_minutes)}
                  {note && <> · {note}</>}
                </div>
              </div>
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