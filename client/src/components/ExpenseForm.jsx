import { useEffect, useState } from "react";

const categories = [
  "Food",
  "Transport",
  "Shopping",
  "Bills",
  "Health",
  "Other",
];

function getToday() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function ExpenseForm({
  expenseToEdit,
  onSave,
  onCancel,
}) {
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(getToday());
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (expenseToEdit) {
      setAmount(String(expenseToEdit.amount));
      setCategory(expenseToEdit.category);
      setNote(expenseToEdit.note || "");
      setDate(new Date(expenseToEdit.date).toISOString().slice(0, 10));
    } else {
      setAmount("");
      setCategory("Food");
      setNote("");
      setDate(getToday());
    }
  }, [expenseToEdit]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);

    const expense = {
      amount: Number(amount),
      category,
      note,
      date,
    };

    const saved = await onSave(expense, expenseToEdit?._id);
    setSaving(false);

    if (saved && !expenseToEdit) {
      setAmount("");
      setCategory("Food");
      setNote("");
      setDate(getToday());
    }
  }

  return (
    <form className="form-stack" onSubmit={handleSubmit}>
      <label>
        Amount (₹)
        <input
          type="number"
          min="0.01"
          step="0.01"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          placeholder="For example, 250"
          required
        />
      </label>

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
        Date
        <input
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          required
        />
      </label>

      <label>
        Note <span className="optional-label">(optional)</span>
        <input
          type="text"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="For example, lunch"
          maxLength="200"
        />
      </label>

      <div className="form-actions">
        <button className="button button-primary" type="submit" disabled={saving}>
          {saving
            ? "Saving..."
            : expenseToEdit
              ? "Save changes"
              : "Add expense"}
        </button>

        {expenseToEdit && (
          <button
            className="button button-secondary"
            type="button"
            onClick={onCancel}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}