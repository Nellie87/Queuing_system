import { useState } from 'react';

const SERVICES = [
  'General Consultation',
  'Lab Tests',
  'Pharmacy',
  'Vaccination',
  'Records Update',
  'Billing',
];

export default function AddCustomerForm({ onAdd }) {
  const [name, setName] = useState('');
  const [service, setService] = useState('');
  const [customService, setCustomService] = useState('');
  const [arrival, setArrival] = useState('');
  const [priority, setPriority] = useState('Normal');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const isOther = service === '__other__';
  const finalService = isOther ? customService.trim() : service;

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    if (isOther && !finalService) {
      setError('Enter a name for the service.');
      return;
    }

    setSubmitting(true);
    try {
      await onAdd({
        name,
        service_required: finalService,
        original_arrival_at: arrival,
        original_priority: priority,
      });
      setName('');
      setService('');
      setCustomService('');
      setArrival('');
      setPriority('Normal');
    } catch (err) {
      setError(err.message || 'Could not add this customer. Check the details and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="add-form" onSubmit={handleSubmit}>
      <h2>Add someone to the queue</h2>
      <div className="form-row">
        <input placeholder="Customer name" value={name} onChange={(e) => setName(e.target.value)} required />
        <select value={service} onChange={(e) => setService(e.target.value)} required>
          <option value="" disabled>Service required</option>
          {SERVICES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
          <option value="__other__">Other…</option>
        </select>
        {isOther && (
          <input
            placeholder="Enter service name"
            value={customService}
            onChange={(e) => setCustomService(e.target.value)}
            required
          />
        )}
      </div>
      <div className="form-row">
        <input type="datetime-local" value={arrival} onChange={(e) => setArrival(e.target.value)} required />
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="Normal">Normal</option>
          <option value="Priority">Priority</option>
          <option value="Emergency">Emergency</option>
        </select>
        <button type="submit" className="primary" disabled={submitting}>
          {submitting ? 'Adding…' : 'Add to queue'}
        </button>
      </div>
      {error && <div className="form-error">{error}</div>}
    </form>
  );
}