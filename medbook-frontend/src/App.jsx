import { useEffect, useState, useCallback } from 'react';
import { getQueue, getServing, addCustomer, updateStatus } from './api';
import QueueTable from './QueueTable';
import AddCustomerForm from './AddCustomerForm';
import { formatWaitingTime, PRIORITY_STYLES } from './priorityHelpers';
import './App.css';

export default function App() {
  const [customers, setCustomers] = useState([]);
  const [serving, setServing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [connectionError, setConnectionError] = useState(null);

  const refresh = useCallback(async () => {
    try {
      const [queue, current] = await Promise.all([getQueue(), getServing()]);
      setCustomers(queue);
      setServing(current);
      setConnectionError(null);
    } catch (err) {
      setConnectionError(err.message);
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
    await refresh();
  }

  async function handleStatusChange(id, status) {
    try {
      await updateStatus(id, status);
      await refresh();
    } catch (err) {
      alert(err.message);
    }
  }

  const nextUp = customers[0];
  const nextStyle = nextUp ? PRIORITY_STYLES[nextUp.effective_priority] : null;

  return (
    <div className="page">
      <h1 className="page-title">Front Desk Queue</h1>
      <p className="page-subtitle">
        Customers are ordered automatically — longer waits move people up.
      </p>

      {connectionError && (
        <div className="form-error" style={{ marginBottom: 16 }}>
          Can't reach the server: {connectionError}
        </div>
      )}

      <div className="status-row">
        <div className="status-card serving-card">
  <div className="status-card-label">Currently being served</div>
  {loading ? (
    <div className="status-card-empty">Loading…</div>
  ) : serving ? (
    <>
      <div className="status-card-name">{serving.name}</div>
      <div className="status-card-meta">{serving.service_required}</div>
      <div className="status-card-actions">
        <button onClick={() => handleStatusChange(serving.id, 'Completed')}>Mark done</button>
        <button onClick={() => handleStatusChange(serving.id, 'Waiting')}>Put back in queue</button>
      </div>
    </>
  ) : (
    <div className="status-card-empty">No one right now</div>
  )}
</div>

        <div className="status-card next-card">
          <div className="status-card-label">Next to serve</div>
          {loading ? (
            <div className="status-card-empty">Loading…</div>
          ) : nextUp ? (
            <>
              <div className="status-card-name">{nextUp.name}</div>
              <div className="status-card-meta">
                {nextUp.service_required} · waiting {formatWaitingTime(nextUp.waiting_minutes)} ·{' '}
                <span style={{ color: nextStyle.color }}>{nextStyle.label}</span>
              </div>
            </>
          ) : (
            <div className="status-card-empty">No one is waiting</div>
          )}
        </div>
      </div>

      <div className="legend">
        <span className="legend-item"><span className="legend-dot" style={{ background: '#B23A1A' }} />Emergency — served first</span>
        <span className="legend-item"><span className="legend-dot" style={{ background: '#93650A' }} />Priority</span>
        <span className="legend-item"><span className="legend-dot" style={{ background: '#2F5A76' }} />Normal</span>
        <span className="legend-item">Priority rises the longer someone waits</span>
      </div>

      <AddCustomerForm onAdd={handleAdd} />

      <QueueTable customers={customers} onStatusChange={handleStatusChange} />
    </div>
  );
}