import { useEffect, useState, useCallback } from 'react';
import { getQueue, addCustomer, updateStatus } from './api';
import QueueTable from './QueueTable';
import AddCustomerForm from './AddCustomerForm';
import { formatWaitingTime, PRIORITY_STYLES } from './priorityHelpers';
import './App.css';

export default function App() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connectionError, setConnectionError] = useState(null);

  const refresh = useCallback(async () => {
    try {
      const data = await getQueue();
      setCustomers(data);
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
    await addCustomer(customer); // AddCustomerForm already catches this
    await refresh();
  }

  async function handleStatusChange(id, status) {
    try {
      await updateStatus(id, status);
      await refresh();
    } catch (err) {
      alert(err.message); // simple for now; can upgrade to inline styling later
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

      <div className="next-up">
        <div className="next-up-label">Next to serve</div>
        {loading ? (
          <div className="next-up-empty">Loading…</div>
        ) : nextUp ? (
          <>
            <div className="next-up-name">{nextUp.name}</div>
            <div className="next-up-meta">
              {nextUp.service_required} · waiting {formatWaitingTime(nextUp.waiting_minutes)} ·{' '}
              <span style={{ color: nextStyle.color }}>{nextStyle.label}</span>
            </div>
          </>
        ) : (
          <div className="next-up-empty">No one is waiting.</div>
        )}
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