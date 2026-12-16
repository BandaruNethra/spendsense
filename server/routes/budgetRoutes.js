const express = require("express");
const {
  getBudgets,
  saveBudget,
} = require("../controllers/budgetController");

const router = express.Router();

router.get("/", getBudgets);
router.put("/", saveBudget);

module.exports = router;