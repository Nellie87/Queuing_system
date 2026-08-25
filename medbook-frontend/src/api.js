const BASE_URL = 'http://127.0.0.1:8000/api';

async function handleResponse(res) {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const message = body.message || 'Something went wrong talking to the server.';
    throw new Error(message);
  }
  return res.json();
}

export async function getQueue() {
  const res = await fetch(`${BASE_URL}/customers`);
  return handleResponse(res);
}

export async function addCustomer(customer) {
  const res = await fetch(`${BASE_URL}/customers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(customer),
  });
  return handleResponse(res);
}

export async function updateStatus(id, status) {
  const res = await fetch(`${BASE_URL}/customers/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  return handleResponse(res);
}

export async function getServing() {
  const res = await fetch(`${BASE_URL}/customers/serving`);
  return handleResponse(res);
}