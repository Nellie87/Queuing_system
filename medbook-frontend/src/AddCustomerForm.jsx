import { useState } from 'react';
import ErrorPopup from './ErrorPopup';
import { localDateTimeValue, toIsoDateTime } from './priorityHelpers';

const SERVICES = [
  'General Consultation',
  'Lab Tests',
  'Pharmacy',
  'Vaccination',
  'Records Update',
  'Billing',
];

const PRIORITIES = [
  { value: 'Normal', hint: 'Standard visit' },
  { value: 'Priority', hint: 'Needs sooner care' },
  { value: 'Emergency', hint: 'Serve immediately' },
];

export default function AddCustomerForm({ onAdd }) {
  const [name, setName] = useState('');
  const [service, setService] = useState('');
  const [customService, setCustomService] = useState('');
  const [arrival, setArrival] = useState(localDateTimeValue);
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
        original_arrival_at: toIsoDateTime(arrival),
        original_priority: priority,
      });
      setName('');
      setService('');
      setCustomService('');
      setArrival(localDateTimeValue());
      setPriority('Normal');
    } catch (err) {
      setError(err.message || 'Could not add this customer. Check the details and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="add-form" onSubmit={handleSubmit}>
      <div className="form-heading">
        <h2>Add to queue</h2>
        <p>Check in a customer and they will be ordered automatically.</p>
      </div>

      <div className="form-grid">
        <label className="field">
          <span>Customer name</span>
          <input
            placeholder="e.g. Jane Wanjiku"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </label>

        <label className="field">
          <span>Service</span>
          <select value={service} onChange={(e) => setService(e.target.value)} required>
            <option value="" disabled>
              Choose a service
            </option>
            {SERVICES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
            <option value="__other__">Other…</option>
          </select>
        </label>

        {isOther && (
          <label className="field field-span">
            <span>Service name</span>
            <input
              placeholder="Enter service name"
              value={customService}
              onChange={(e) => setCustomService(e.target.value)}
              required
            />
          </label>
        )}

        <label className="field">
          <span>Arrived at</span>
          <input
            type="datetime-local"
            value={arrival}
            max={localDateTimeValue()}
            onChange={(e) => setArrival(e.target.value)}
            required
          />
        </label>

        <fieldset className="field field-span">
          <legend>Priority</legend>
          <div className="priority-picks" role="radiogroup" aria-label="Priority">
            {PRIORITIES.map((p) => (
              <button
                key={p.value}
                type="button"
                className={`priority-pick priority-pick-${p.value.toLowerCase()} ${priority === p.value ? 'is-selected' : ''}`}
                onClick={() => setPriority(p.value)}
                aria-pressed={priority === p.value}
              >
                <strong>{p.value}</strong>
                <span>{p.hint}</span>
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="form-footer">
        <button type="submit" className="primary" disabled={submitting}>
          {submitting ? 'Adding…' : 'Add to queue'}
        </button>
      </div>

      <ErrorPopup
        title="Couldn’t add this customer"
        message={error}
        onClose={() => setError(null)}
      />
    </form>
  );
}
