const Expense = require("../models/Expense");
const Budget = require("../models/Budget");

function makeError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function getMonthRange(month) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    throw makeError("Month must use YYYY-MM format.", 400);
  }

  const [year, monthNumber] = month.split("-").map(Number);

  return {
    start: new Date(Date.UTC(year, monthNumber - 1, 1)),
    end: new Date(Date.UTC(year, monthNumber, 1)),
  };
}

function roundMoney(value) {
  return Math.round(value * 100) / 100;
}

async function getDashboard(req, res, next) {
  try {
    const month = req.query.month || new Date().toISOString().slice(0, 7);
    const { start, end } = getMonthRange(month);

    const previousMonthDate = new Date(
      Date.UTC(
        Number(month.slice(0, 4)),
        Number(month.slice(5, 7)) - 2,
        1
      )
    );
    const previousMonth = previousMonthDate.toISOString().slice(0, 7);
    const previousRange = getMonthRange(previousMonth);

    const [expenses, previousExpenses, budgets] = await Promise.all([
      Expense.find({ date: { $gte: start, $lt: end } }),
      Expense.find({
        date: { $gte: previousRange.start, $lt: previousRange.end },
      }),
      Budget.find({ month }),
    ]);

    const currentTotals = new Map();
    const previousTotals = new Map();

    for (const expense of expenses) {
      currentTotals.set(
        expense.category,
        (currentTotals.get(expense.category) || 0) + expense.amount
      );
    }

    for (const expense of previousExpenses) {
      previousTotals.set(
        expense.category,
        (previousTotals.get(expense.category) || 0) + expense.amount
      );
    }

    const budgetTotals = new Map(
      budgets.map((budget) => [budget.category, budget.limit])
    );

    const allCategories = new Set([
      ...currentTotals.keys(),
      ...previousTotals.keys(),
      ...budgetTotals.keys(),
    ]);

    const categories = Array.from(allCategories).map((category) => {
      const spent = currentTotals.get(category) || 0;
      const previousSpent = previousTotals.get(category) || 0;
      const budget = budgetTotals.get(category) || 0;

      return {
        category,
        spent: roundMoney(spent),
        previousSpent: roundMoney(previousSpent),
        budget: roundMoney(budget),
        remaining: roundMoney(budget - spent),
      };
    });

    const totalSpent = expenses.reduce(
      (sum, expense) => sum + expense.amount,
      0
    );

    const previousMonthSpent = previousExpenses.reduce(
      (sum, expense) => sum + expense.amount,
      0
    );

    const totalBudget = budgets.reduce(
      (sum, budget) => sum + budget.limit,
      0
    );

    const changeAmount = totalSpent - previousMonthSpent;
    const changePercent =
      previousMonthSpent === 0
        ? null
        : (changeAmount / previousMonthSpent) * 100;

    const increasedCategory = categories
      .filter(
        (item) =>
          item.previousSpent > 0 && item.spent > item.previousSpent
      )
      .sort(
        (a, b) =>
          (b.spent - b.previousSpent) - (a.spent - a.previousSpent)
      )[0];

    let insight = "No category spending increased compared with last month.";

    if (previousExpenses.length === 0) {
      insight = "Add last month's expenses to see a month-to-month comparison.";
    } else if (increasedCategory) {
      const increase = roundMoney(
        increasedCategory.spent - increasedCategory.previousSpent
      );

      insight = `${increasedCategory.category} spending increased by ${increase} compared with last month.`;
    }

    res.json({
      month,
      previousMonth,
      totalSpent: roundMoney(totalSpent),
      previousMonthSpent: roundMoney(previousMonthSpent),
      changeAmount: roundMoney(changeAmount),
      changePercent:
        changePercent === null ? null : roundMoney(changePercent),
      totalBudget: roundMoney(totalBudget),
      remainingBudget: roundMoney(totalBudget - totalSpent),
      categories,
      insight,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getDashboard };