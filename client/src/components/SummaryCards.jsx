function formatRupees(amount = 0) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amount);
}

export default function SummaryCards({ dashboard }) {
  const totalSpent = dashboard?.totalSpent ?? 0;
  const totalBudget = dashboard?.totalBudget ?? 0;
  const remainingBudget = dashboard?.remainingBudget ?? 0;
  const previousMonthSpent = dashboard?.previousMonthSpent ?? 0;

  let comparisonText;

  if (previousMonthSpent > 0) {
    const changeAmount =
      dashboard?.changeAmount ?? totalSpent - previousMonthSpent;

    const changePercent =
      dashboard?.changePercent ??
      (changeAmount / previousMonthSpent) * 100;

    if (changeAmount > 0) {
      comparisonText = `Up ${formatRupees(changeAmount)} (${Math.abs(
        changePercent
      ).toFixed(0)}%) from last month`;
    } else if (changeAmount < 0) {
      comparisonText = `Down ${formatRupees(
        Math.abs(changeAmount)
      )} (${Math.abs(changePercent).toFixed(0)}%) from last month`;
    } else {
      comparisonText = "Same as last month";
    }
  } else if (totalSpent > 0) {
    comparisonText = "No expenses recorded last month";
  } else {
    comparisonText = "No spending recorded in either month";
  }

  return (
    <section className="summary-grid" aria-label="Monthly summary">
      <article className="summary-card">
        <p>Total spent</p>
        <h2>{formatRupees(totalSpent)}</h2>
      </article>

      <article className="summary-card">
        <p>Monthly budget</p>
        <h2>{formatRupees(totalBudget)}</h2>
      </article>

      <article className="summary-card">
        <p>Budget remaining</p>
        <h2>{formatRupees(remainingBudget)}</h2>
      </article>

      <article className="summary-card">
        <p>Last month</p>
        <h2>{formatRupees(previousMonthSpent)}</h2>
        <p>{comparisonText}</p>
      </article>
    </section>
  );
}