import { useEffect, useState, useCallback, useRef } from 'react';
import { getQueue, getServing, addCustomer, updateStatus } from './api';
import QueueTable from './QueueTable';
import AddCustomerForm from './AddCustomerForm';
import ErrorPopup from './ErrorPopup';
import Toaster, { useToasts } from './Toaster';
import { formatWaitingTime, initials, PRIORITY_STYLES } from './priorityHelpers';
import './App.css';

const STATUS_TOASTS = {
  'Being Served': (name) => `Now serving ${name}`,
  Completed: (name) => `${name} marked as done`,
  Waiting: (name) => `${name} put back in the queue`,
  Cancelled: (name) => `${name} cancelled`,
};

export default function App() {
  const [customers, setCustomers] = useState([]);
  const [serving, setServing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [connectionError, setConnectionError] = useState(null);
  const [popupError, setPopupError] = useState(null);
  const [lastRefresh, setLastRefresh] = useState(null);
  const wasOfflineRef = useRef(false);
  const { toasts, toast, dismiss } = useToasts();

  const refresh = useCallback(async () => {
    try {
      const [queue, current] = await Promise.all([getQueue(), getServing()]);
      setCustomers(Array.isArray(queue) ? queue : []);
      setServing(current?.id ? current : null);
      setConnectionError(null);
      wasOfflineRef.current = false;
      setLastRefresh(new Date());
    } catch (err) {
      setConnectionError(err.message);
      if (!wasOfflineRef.current) {
        setPopupError({
          title: 'Can’t reach the server',
          message: err.message,
        });
      }
      wasOfflineRef.current = true;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 15000);
    return () => clearInterval(interval);
  }, [refresh]);

  async function handleAdd(customer) {
    await addCustomer(customer);
    toast(`${customer.name} added to the queue`);
    await refresh();
  }

  function personName(id) {
    if (serving?.id === id) return serving.name;
    return customers.find((c) => c.id === id)?.name || 'Customer';
  }

  async function handleStatusChange(id, status) {
    const name = personName(id);
    try {
      await updateStatus(id, status);
      toast((STATUS_TOASTS[status] || ((n) => `${n} updated`))(name));
      await refresh();
    } catch (err) {
      toast(err.message || 'Couldn’t update the queue', 'error');
    }
  }

  const nextUp = customers[0];
  const nextStyle = nextUp ? PRIORITY_STYLES[nextUp.effective_priority] : null;
  const emergencyCount = customers.filter((c) => c.effective_priority === 'Emergency').length;
  const longestWait = customers.reduce((max, c) => Math.max(max, c.waiting_minutes ?? 0), 0);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M9 2v14M2 9h14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          </span>
          <div>
            <div className="brand-name">Medbook</div>
            <div className="brand-sub">Front desk queue</div>
          </div>
        </div>
        <div className="topbar-meta">
          <span className={`live-dot ${connectionError ? 'is-offline' : ''}`}>
            {connectionError ? 'Offline' : 'Live'}
          </span>
          {lastRefresh && (
            <span className="refresh-time">
              Updated {lastRefresh.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
        </div>
      </header>

      <main className="page">
        <div className="page-intro">
          <div>
            <h1 className="page-title">Waiting room</h1>
            <p className="page-subtitle">
              People are ordered automatically -longer waits move them up.
            </p>
          </div>
          <div className="stat-pills">
            <div className="stat-pill">
              <span className="stat-value">{loading ? '—' : customers.length}</span>
              <span className="stat-label">Waiting</span>
            </div>
            <div className="stat-pill">
              <span className="stat-value">{loading ? '—' : emergencyCount}</span>
              <span className="stat-label">Emergency</span>
            </div>
            <div className="stat-pill">
              <span className="stat-value">{loading ? '—' : longestWait ? formatWaitingTime(longestWait) : '0m'}</span>
              <span className="stat-label">Longest wait</span>
            </div>
          </div>
        </div>

        <div className="desk-layout">
          <div className="status-row">
              <div className="status-card serving-card">
                <div className="status-card-label">Now serving</div>
                {loading ? (
                  <div className="status-skeleton">
                    <span className="skeleton avatar-skel" />
                    <div>
                      <div className="skeleton skel-name" />
                      <div className="skeleton skel-meta" />
                    </div>
                  </div>
                ) : serving ? (
                  <>
                    <div className="status-person">
                      <span className="avatar avatar-on-green">{initials(serving.name)}</span>
                      <div>
                        <div className="status-card-name">{serving.name}</div>
                        <div className="status-card-meta">{serving.service_required}</div>
                      </div>
                    </div>
                    <div className="status-card-actions">
                      <button
                        type="button"
                        className="btn-on-dark-solid"
                        onClick={() => handleStatusChange(serving.id, 'Completed')}
                      >
                        Mark done
                      </button>
                      <button
                        type="button"
                        className="btn-on-dark-ghost"
                        onClick={() => handleStatusChange(serving.id, 'Waiting')}
                      >
                        Put back in queue
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="status-card-empty">Desk is free -start the next person</div>
                )}
              </div>

              <div className="status-card next-card">
                <div className="status-card-label">Next to serve</div>
                {loading ? (
                  <div className="status-skeleton">
                    <span className="skeleton avatar-skel" />
                    <div>
                      <div className="skeleton skel-name" />
                      <div className="skeleton skel-meta" />
                    </div>
                  </div>
                ) : nextUp ? (
                  <>
                    <div className="status-person">
                      <span className="avatar avatar-on-dark">{initials(nextUp.name)}</span>
                      <div>
                        <div className="status-card-name">{nextUp.name}</div>
                        <div className="status-card-meta">
                          {nextUp.service_required} · waiting {formatWaitingTime(nextUp.waiting_minutes)}
                        </div>
                        {nextStyle && (
                          <span className="priority-chip" style={{ color: nextStyle.color, background: nextStyle.bg }}>
                            {nextStyle.label}
                          </span>
                        )}
                      </div>
                    </div>
                    {!serving && (
                      <div className="status-card-actions">
                        <button
                          type="button"
                          className="btn-on-dark-solid"
                          onClick={() => handleStatusChange(nextUp.id, 'Being Served')}
                        >
                          Start serving
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="status-card-empty">No one is waiting</div>
                )}
              </div>
            </div>

          <section className="queue-section">
            <div className="section-header">
              <h2>Queue</h2>
              <span className="count-chip">{customers.length} waiting</span>
            </div>
            <div className="queue-scroll">
              <QueueTable customers={customers} onStatusChange={handleStatusChange} />
            </div>
          </section>

          <div className="desk-tools">
            <div className="legend">
              <span className="legend-item">
                <span className="legend-dot" style={{ background: PRIORITY_STYLES.Emergency.color }} />
                Emergency -served first
              </span>
              <span className="legend-item">
                <span className="legend-dot" style={{ background: PRIORITY_STYLES.Priority.color }} />
                Priority
              </span>
              <span className="legend-item">
                <span className="legend-dot" style={{ background: PRIORITY_STYLES.Normal.color }} />
                Normal
              </span>
              <span className="legend-item legend-note">Priority rises the longer someone waits</span>
            </div>

            <AddCustomerForm onAdd={handleAdd} onToast={toast} />
          </div>
        </div>
      </main>

      <ErrorPopup
        title={popupError?.title}
        message={popupError?.message}
        onClose={() => setPopupError(null)}
      />
      <Toaster toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
