const mongoose = require("mongoose");

const categories = [
  "Food",
  "Transport",
  "Shopping",
  "Bills",
  "Health",
  "Other",
];

const budgetSchema = new mongoose.Schema(
  {
    month: {
      type: String,
      required: true,
      match: /^\d{4}-(0[1-9]|1[0-2])$/,
    },
    category: {
      type: String,
      required: true,
      enum: categories,
    },
    limit: {
      type: Number,
      required: true,
      min: 0.01,
    },
  },
  { timestamps: true }
);

// One budget per category for each month.
budgetSchema.index({ month: 1, category: 1 }, { unique: true });

module.exports = mongoose.model("Budget", budgetSchema);