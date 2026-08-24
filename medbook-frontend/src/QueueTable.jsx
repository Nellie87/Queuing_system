const ALLOWED_TRANSITIONS = {
  Waiting: ['Being Served', 'Cancelled'],
  'Being Served': ['Completed', 'Waiting'],
  Completed: [],
  Cancelled: [],
};

export default function QueueTable({ customers, onStatusChange }) {
  return (
    <table border="1" cellPadding="8">
      <thead>
        <tr>
          <th>Name</th>
          <th>Original Priority</th>
          <th>Effective Priority</th>
          <th>Waiting (min)</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {customers.map((c) => (
          <tr key={c.id}>
            <td>{c.name}</td>
            <td>{c.original_priority}</td>
            <td>{c.effective_priority}</td>
            <td>{c.waiting_minutes}</td>
            <td>{c.status}</td>
            <td>
              {ALLOWED_TRANSITIONS[c.status]?.map((next) => (
                <button key={next} onClick={() => onStatusChange(c.id, next)}>
                  {next}
                </button>
              ))}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}