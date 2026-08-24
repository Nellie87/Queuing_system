import { useEffect, useState, useCallback } from 'react';
import { getQueue, addCustomer, updateStatus } from './api';
import QueueTable from './QueueTable';
import AddCustomerForm from './AddCustomerForm';

export default function App() {
  const [customers, setCustomers] = useState([]);

  const refresh = useCallback(async () => {
    setCustomers(await getQueue());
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
    await updateStatus(id, status);
    await refresh();
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>Service Queue</h1>
      <AddCustomerForm onAdd={handleAdd} />
      <button onClick={refresh}>Refresh</button>
      <QueueTable customers={customers} onStatusChange={handleStatusChange} />
    </div>
  );
}