import { useState } from 'react';

export default function AddCustomerForm({ onAdd }) {
  const [name, setName] = useState('');
  const [service, setService] = useState('');
  const [arrival, setArrival] = useState('');
  const [priority, setPriority] = useState('Normal');
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    try {
      await onAdd({
        name,
        service_required: service,
        original_arrival_at: arrival,
        original_priority: priority,
      });
      setName(''); setService(''); setArrival('');
    } catch (err) {
      setError(err.message || 'Failed to add customer');
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
      <input placeholder="Service required" value={service} onChange={(e) => setService(e.target.value)} required />
      <input type="datetime-local" value={arrival} onChange={(e) => setArrival(e.target.value)} required />
      <select value={priority} onChange={(e) => setPriority(e.target.value)}>
        <option>Normal</option>
        <option>Priority</option>
        <option>Emergency</option>
      </select>
      <button type="submit">Add Customer</button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </form>
  );
}