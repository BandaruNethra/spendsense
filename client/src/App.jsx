import { useCallback, useEffect, useState } from "react";

import {
  createExpense,
  deleteExpense,
  getBudgets,
  getDashboard,
  getExpenses,
  saveBudget,
  updateExpense,
} from "./services/api";

import SummaryCards from "./components/SummaryCards";
import ExpenseForm from "./components/ExpenseForm";
import ExpenseList from "./components/ExpenseList";
import BudgetForm from "./components/BudgetForm";

import "./App.css";

function getCurrentMonth() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");

  return `${now.getFullYear()}-${month}`;
}

export default function App() {
  const [month, setMonth] = useState(getCurrentMonth());
  const [dashboard, setDashboard] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [expenseToEdit, setExpenseToEdit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [dashboardData, expenseData, budgetData] = await Promise.all([
        getDashboard(month),
        getExpenses(month),
        getBudgets(month),
      ]);

      setDashboard(dashboardData);
      setExpenses(expenseData);
      setBudgets(budgetData);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [month]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleSaveExpense(expense, id) {
    setError("");

    try {
      if (id) {
        await updateExpense(id, expense);
      } else {
        await createExpense(expense);
      }

      setExpenseToEdit(null);
      await loadData();
      return true;
    } catch (requestError) {
      setError(requestError.message);
      return false;
    }
  }

  async function handleDeleteExpense(id) {
    const shouldDelete = window.confirm("Delete this expense?");

    if (!shouldDelete) {
      return;
    }

    setError("");

    try {
      await deleteExpense(id);
      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleSaveBudget(budget) {
    setError("");

    try {
      await saveBudget(budget);
      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="SpendSense home">
          <span className="brand-mark">₹</span>
          <span>SpendSense</span>
        </a>
        <span className="topbar-note">Your money, made clearer</span>
      </header>

      <main className="page-content">
        <section className="hero-row">
          <div>
            <p className="eyebrow">MONTHLY OVERVIEW</p>
            <h1>Spend with clarity.</h1>
            <p className="hero-description">
              Keep track of your expenses and stay close to your budget.
            </p>
          </div>

          <label className="month-picker">
            <span>Choose month</span>
            <input
              type="month"
              value={month}
              onChange={(event) => setMonth(event.target.value)}
            />
          </label>
        </section>

        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <p className="loading-message">Loading your spending...</p>
        ) : (
          <>
            <SummaryCards dashboard={dashboard} />

            {dashboard?.insight && (
              <section className="insight-card">
                <span className="insight-icon">✦</span>
                <div>
                  <p className="eyebrow">SPENDING INSIGHT</p>
                  <p>{dashboard.insight}</p>
                </div>
              </section>
            )}

            <section className="content-grid">
              <article className="panel">
                <div className="panel-heading">
                  <div>
                    <p className="eyebrow">
                      {expenseToEdit ? "EDIT ENTRY" : "NEW ENTRY"}
                    </p>
                    <h2>
                      {expenseToEdit ? "Update expense" : "Add an expense"}
                    </h2>
                  </div>
                </div>

                <ExpenseForm
                  expenseToEdit={expenseToEdit}
                  onSave={handleSaveExpense}
                  onCancel={() => setExpenseToEdit(null)}
                />
              </article>

              <article className="panel">
                <div className="panel-heading">
                  <div>
                    <p className="eyebrow">PLAN AHEAD</p>
                    <h2>Monthly budgets</h2>
                  </div>
                </div>

                <BudgetForm
                  month={month}
                  budgets={budgets}
                  onSave={handleSaveBudget}
                />
              </article>
            </section>

            <section className="panel expense-panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">YOUR ACTIVITY</p>
                  <h2>Expenses</h2>
                </div>
                <span className="item-count">
                  {expenses.length} {expenses.length === 1 ? "entry" : "entries"}
                </span>
              </div>

              <ExpenseList
                expenses={expenses}
                onEdit={setExpenseToEdit}
                onDelete={handleDeleteExpense}
              />
            </section>
          </>
        )}

        <footer className="page-footer">
          SpendSense · A clearer view of your spending
        </footer>
      </main>
    </div>
  );
}