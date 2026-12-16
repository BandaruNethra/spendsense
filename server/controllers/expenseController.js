const mongoose = require("mongoose");
const Expense = require("../models/Expense");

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

function cleanExpenseInput(input, partial = false) {
  const data = {};

  if (!partial || input.amount !== undefined) {
    const amount = Number(input.amount);

    if (
      input.amount === "" ||
      input.amount === null ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      throw makeError("Amount must be a number greater than zero.", 400);
    }

    data.amount = amount;
  }

  if (!partial || input.category !== undefined) {
    const category =
      typeof input.category === "string" ? input.category.trim() : "";

    if (!allowedCategories.includes(category)) {
      throw makeError("Choose a valid expense category.", 400);
    }

    data.category = category;
  }

  if (input.note !== undefined) {
    if (typeof input.note !== "string") {
      throw makeError("Note must be text.", 400);
    }

    data.note = input.note.trim();
  }

  if (!partial || input.date !== undefined) {
    if (input.date === "" || input.date === null) {
      throw makeError("Enter a valid date.", 400);
    }

    const date = input.date === undefined ? new Date() : new Date(input.date);

    if (Number.isNaN(date.getTime())) {
      throw makeError("Enter a valid date.", 400);
    }

    data.date = date;
  }

  return data;
}

async function getExpenses(req, res, next) {
  try {
    const filter = {};

    if (req.query.month) {
      const { start, end } = getMonthRange(req.query.month);
      filter.date = { $gte: start, $lt: end };
    }

    const expenses = await Expense.find(filter).sort({
      date: -1,
      createdAt: -1,
    });

    res.json(expenses);
  } catch (error) {
    next(error);
  }
}

async function createExpense(req, res, next) {
  try {
    const data = cleanExpenseInput(req.body);
    const expense = await Expense.create(data);

    res.status(201).json(expense);
  } catch (error) {
    next(error);
  }
}

async function updateExpense(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw makeError("Invalid expense ID.", 400);
    }

    const data = cleanExpenseInput(req.body, true);

    if (Object.keys(data).length === 0) {
      throw makeError("Send at least one field to update.", 400);
    }

    const expense = await Expense.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });

    if (!expense) {
      throw makeError("Expense not found.", 404);
    }

    res.json(expense);
  } catch (error) {
    next(error);
  }
}

async function deleteExpense(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw makeError("Invalid expense ID.", 400);
    }

    const expense = await Expense.findByIdAndDelete(req.params.id);

    if (!expense) {
      throw makeError("Expense not found.", 404);
    }

    res.json({ message: "Expense deleted." });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
};