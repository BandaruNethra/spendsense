import { useEffect, useState } from "react";

const categories = [
  "Food",
  "Transport",
  "Shopping",
  "Bills",
  "Health",
  "Other",
];

function formatRupees(amount = 0) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amount);
}

export default function BudgetForm({ month, budgets, onSave }) {
  const [category, setCategory] = useState("Food");
  const [limit, setLimit] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const existingBudget = budgets.find(
      (budget) => budget.category === category
    );

    setLimit(existingBudget ? String(existingBudget.limit) : "");
  }, [category, budgets]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);

    await onSave({
      month,
      category,
      limit: Number(limit),
    });

    setSaving(false);
  }

  return (
    <div>
      <form className="form-stack" onSubmit={handleSubmit}>
        <label>
          Category
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label>
          Monthly limit (₹)
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={limit}
            onChange={(event) => setLimit(event.target.value)}
            placeholder="For example, 5000"
            required
          />
        </label>

        <button className="button button-primary" type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save budget"}
        </button>
      </form>

      <div className="budget-list">
        <h3>Budgets this month</h3>

        {budgets.length === 0 ? (
          <p className="muted-text">No budgets set yet.</p>
        ) : (
          budgets.map((budget) => (
            <div className="budget-row" key={budget._id}>
              <span>{budget.category}</span>
              <strong>{formatRupees(budget.limit)}</strong>
            </div>
          ))
        )}
      </div>
    </div>
  );
}