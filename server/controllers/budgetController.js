const Budget = require("../models/Budget");

const allowedCategories = [
  "Food",
  "Transport",
  "Shopping",
  "Bills",
  "Health",
  "Other",
];

function makeError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function isValidMonth(month) {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(month);
}

async function getBudgets(req, res, next) {
  try {
    const { month } = req.query;

    if (!month || !isValidMonth(month)) {
      throw makeError("Provide a month using YYYY-MM format.", 400);
    }

    const budgets = await Budget.find({ month }).sort({ category: 1 });

    res.json(budgets);
  } catch (error) {
    next(error);
  }
}

async function saveBudget(req, res, next) {
  try {
    const { month, category, limit } = req.body;
    const numericLimit = Number(limit);

    if (!month || !isValidMonth(month)) {
      throw makeError("Provide a month using YYYY-MM format.", 400);
    }

    if (!allowedCategories.includes(category)) {
      throw makeError("Choose a valid budget category.", 400);
    }

    if (
      limit === "" ||
      limit === null ||
      !Number.isFinite(numericLimit) ||
      numericLimit <= 0
    ) {
      throw makeError("Budget limit must be greater than zero.", 400);
    }

    // Update this category's budget for this month, or create it if missing.
    const budget = await Budget.findOneAndUpdate(
      { month, category },
      { $set: { limit: numericLimit } },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    res.json(budget);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getBudgets,
  saveBudget,
};