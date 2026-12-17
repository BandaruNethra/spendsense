const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.error?.message || `Request failed (${response.status})`
    );
  }

  return data;
}

export function getExpenses(month) {
  return request(`/expenses?month=${encodeURIComponent(month)}`);
}

export function createExpense(expense) {
  return request("/expenses", {
    method: "POST",
    body: JSON.stringify(expense),
  });
}

export function updateExpense(id, expense) {
  return request(`/expenses/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(expense),
  });
}

export function deleteExpense(id) {
  return request(`/expenses/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export function getBudgets(month) {
  return request(`/budgets?month=${encodeURIComponent(month)}`);
}

export function saveBudget(budget) {
  return request("/budgets", {
    method: "PUT",
    body: JSON.stringify(budget),
  });
}

export function getDashboard(month) {
  return request(`/dashboard?month=${encodeURIComponent(month)}`);
}