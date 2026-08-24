const BASE_URL = 'http://127.0.0.1:8000/api';

export async function getQueue() {
  const res = await fetch(`${BASE_URL}/customers`);
  return res.json();
}

export async function addCustomer(customer) {
  const res = await fetch(`${BASE_URL}/customers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(customer),
  });
  if (!res.ok) throw await res.json();
  return res.json();
}

export async function updateStatus(id, status) {
  const res = await fetch(`${BASE_URL}/customers/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw await res.json();
  return res.json();
}