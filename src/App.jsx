import { useEffect, useState } from 'react';
import './App.css';

const STORAGE_KEY = 'et_transactions_v1';

const CATEGORIES = [
  'Food & Dining',
  'Transport',
  'Utilities & Bills',
  'Education',
  'Shopping',
  'Health',
  'Salary / Income',
  'Other',
];

const CHART_COLORS = [
  '#2563eb',
  '#16a34a',
  '#d97706',
  '#dc2626',
  '#7c3aed',
  '#0891b2',
  '#db2777',
  '#4b5563',
];

function getDefaultMonth() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function getDefaultDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const initialTransactions = [
  {
    id: 1,
    title: 'Monthly Allowance / Stipend',
    type: 'income',
    category: 'Salary / Income',
    amount: 15000,
    date: `${getDefaultMonth()}-01`,
  },
  {
    id: 2,
    title: 'Lunch & Coffee',
    type: 'expense',
    category: 'Food & Dining',
    amount: 450,
    date: `${getDefaultMonth()}-03`,
  },
  {
    id: 3,
    title: 'Metro & Bus Pass',
    type: 'expense',
    category: 'Transport',
    amount: 600,
    date: `${getDefaultMonth()}-05`,
  },
  {
    id: 4,
    title: 'Books & Printouts',
    type: 'expense',
    category: 'Education',
    amount: 1200,
    date: `${getDefaultMonth()}-08`,
  },
  {
    id: 5,
    title: 'Mobile & Internet Recharge',
    type: 'expense',
    category: 'Utilities & Bills',
    amount: 799,
    date: `${getDefaultMonth()}-10`,
  },
  {
    id: 6,
    title: 'Winter Muffler & Essentials',
    type: 'expense',
    category: 'Shopping',
    amount: 950,
    date: `${getDefaultMonth()}-12`,
  },
];

// SVG Pie Chart for Expenses by Category
function CategoryPieChart({ categoryExpenses }) {
  const total = categoryExpenses.reduce((sum, item) => sum + item.amount, 0);

  if (total <= 0 || categoryExpenses.length === 0) {
    return (
      <div className="chart-empty">
        No expense data available for Pie Chart.
      </div>
    );
  }

  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  let accumulatedOffset = 0;

  return (
    <div className="pie-chart-wrap">
      <svg viewBox="0 0 200 200" className="pie-svg" role="img" aria-label="Pie Chart for expenses by category">
        <g transform="translate(100, 100) rotate(-90)">
          {categoryExpenses.map((entry, idx) => {
            const fraction = entry.amount / total;
            const dashLength = fraction * circumference;
            const dashArray = `${dashLength} ${circumference}`;
            const dashOffset = -accumulatedOffset;
            accumulatedOffset += dashLength;

            return (
              <circle
                key={entry.category}
                r={radius}
                cx="0"
                cy="0"
                fill="transparent"
                stroke={CHART_COLORS[idx % CHART_COLORS.length]}
                strokeWidth="36"
                strokeDasharray={dashArray}
                strokeDashoffset={dashOffset}
              />
            );
          })}
        </g>
        <text x="100" y="96" textAnchor="middle" className="pie-center-label">
          Total Exp
        </text>
        <text x="100" y="114" textAnchor="middle" className="pie-center-val">
          ₹{Math.round(total)}
        </text>
      </svg>

      <ul className="legend-list">
        {categoryExpenses.map((entry, idx) => {
          const pct = ((entry.amount / total) * 100).toFixed(1);
          return (
            <li key={entry.category} className="legend-item">
              <span
                className="legend-dot"
                style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
              ></span>
              <span className="legend-name">{entry.category}</span>
              <strong className="legend-val">
                ₹{entry.amount.toFixed(0)} ({pct}%)
              </strong>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// SVG Bar Chart for Income vs Expense
function IncomeExpenseBarChart({ totalIncome, totalExpense }) {
  const maxVal = Math.max(totalIncome, totalExpense, 1);
  const incomeHeight = (totalIncome / maxVal) * 130;
  const expenseHeight = (totalExpense / maxVal) * 130;

  return (
    <div className="bar-chart-wrap">
      <svg viewBox="0 0 280 190" className="bar-svg" role="img" aria-label="Bar Chart for Income vs Expense">
        {/* Baseline */}
        <line x1="35" y1="150" x2="245" y2="150" stroke="#cbd5e1" strokeWidth="2" />

        {/* Income Bar */}
        <rect
          x="65"
          y={150 - incomeHeight}
          width="56"
          height={incomeHeight}
          rx="6"
          fill="#16a34a"
        />
        <text x="93" y={Math.max(14, 150 - incomeHeight - 6)} textAnchor="middle" className="bar-val-text">
          ₹{totalIncome.toFixed(0)}
        </text>
        <text x="93" y="170" textAnchor="middle" className="bar-label-text">
          Income
        </text>

        {/* Expense Bar */}
        <rect
          x="160"
          y={150 - expenseHeight}
          width="56"
          height={expenseHeight}
          rx="6"
          fill="#dc2626"
        />
        <text x="188" y={Math.max(14, 150 - expenseHeight - 6)} textAnchor="middle" className="bar-val-text">
          ₹{totalExpense.toFixed(0)}
        </text>
        <text x="188" y="170" textAnchor="middle" className="bar-label-text">
          Expense
        </text>
      </svg>
    </div>
  );
}

// SVG Line Chart for Per Day Expenses Trend
function DailyExpenseLineChart({ dailyExpenses }) {
  if (!dailyExpenses || dailyExpenses.length === 0) {
    return (
      <div className="chart-empty">
        No daily expenses recorded for this selection.
      </div>
    );
  }

  const width = 340;
  const height = 190;
  const padLeft = 42;
  const padRight = 20;
  const padTop = 22;
  const padBottom = 36;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const maxAmount = Math.max(...dailyExpenses.map((d) => d.amount), 1);

  const points = dailyExpenses.map((d, index) => {
    const x =
      dailyExpenses.length === 1
        ? padLeft + plotW / 2
        : padLeft + (index / (dailyExpenses.length - 1)) * plotW;
    const y = padTop + plotH - (d.amount / maxAmount) * plotH;
    return { x, y, label: d.dayLabel, amount: d.amount };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div className="line-chart-wrap">
      <svg viewBox={`0 0 ${width} ${height}`} className="line-svg" role="img" aria-label="Line Chart for per day expenses trend">
        {/* Axes */}
        <line
          x1={padLeft}
          y1={padTop + plotH}
          x2={width - padRight}
          y2={padTop + plotH}
          stroke="#cbd5e1"
          strokeWidth="2"
        />
        <line
          x1={padLeft}
          y1={padTop}
          x2={padLeft}
          y2={padTop + plotH}
          stroke="#cbd5e1"
          strokeWidth="2"
        />

        {/* Y Max Label */}
        <text x={padLeft - 6} y={padTop + 6} textAnchor="end" className="axis-text">
          ₹{Math.round(maxAmount)}
        </text>
        <text x={padLeft - 6} y={padTop + plotH} textAnchor="end" className="axis-text">
          ₹0
        </text>

        {/* Line */}
        {points.length > 1 && (
          <polyline
            fill="none"
            stroke="#2563eb"
            strokeWidth="2.5"
            points={polylinePoints}
          />
        )}

        {/* Dots & X Labels */}
        {points.map((pt) => (
          <g key={pt.label}>
            <circle cx={pt.x} cy={pt.y} r="4.5" fill="#2563eb" />
            <text x={pt.x} y={pt.y - 8} textAnchor="middle" className="point-val-text">
              ₹{Math.round(pt.amount)}
            </text>
            <text x={pt.x} y={height - 12} textAnchor="middle" className="axis-text">
              {pt.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function App() {
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback to initial data
    }
    return initialTransactions;
  });

  const [title, setTitle] = useState('');
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState('Food & Dining');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(() => getDefaultDate());
  const [formError, setFormError] = useState('');

  // Filter & Search States
  const [selectedMonth, setSelectedMonth] = useState(() => getDefaultMonth());
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Persist transactions to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    } catch {
      // Ignore storage errors
    }
  }, [transactions]);

  // Available months from data + current month
  const monthOptions = Array.from(
    new Set([
      getDefaultMonth(),
      ...transactions.map((t) => (t.date || '').slice(0, 7)).filter(Boolean),
    ])
  ).sort((a, b) => b.localeCompare(a));

  const handleAddTransaction = (e) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount);

    if (!title.trim()) {
      setFormError('Please enter a title/description.');
      return;
    }
    if (Number.isNaN(numericAmount) || numericAmount <= 0) {
      setFormError('Please enter a valid positive amount.');
      return;
    }
    if (!date) {
      setFormError('Please select a date.');
      return;
    }

    setFormError('');
    const newEntry = {
      id: Date.now(),
      title: title.trim(),
      type,
      category,
      amount: numericAmount,
      date,
    };

    setTransactions((prev) => [newEntry, ...prev]);
    setTitle('');
    setAmount('');
    if (date.slice(0, 7) !== selectedMonth) {
      setSelectedMonth(date.slice(0, 7));
    }
  };

  const handleDeleteTransaction = (id) => {
    setTransactions((prev) => prev.filter((item) => item.id !== id));
  };

  // Transactions in selected month
  const monthlyTransactions = transactions.filter((t) =>
    selectedMonth === 'All' ? true : (t.date || '').startsWith(selectedMonth)
  );

  // Filtered + Searched list for display & CSV export
  const filteredTransactions = monthlyTransactions.filter((t) => {
    const matchesCategory =
      selectedCategory === 'All' || t.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q) ||
      String(t.amount).includes(q) ||
      (t.date || '').includes(q);
    return matchesCategory && matchesSearch;
  });

  // Monthly Summary calculations
  const monthlyIncome = monthlyTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyExpense = monthlyTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlySavings = monthlyIncome - monthlyExpense;

  // Expenses by category (for Pie Chart)
  const expenseItemsForCharts = filteredTransactions.filter(
    (t) => t.type === 'expense'
  );

  const categoryExpenseMap = {};
  expenseItemsForCharts.forEach((item) => {
    categoryExpenseMap[item.category] =
      (categoryExpenseMap[item.category] || 0) + item.amount;
  });

  const categoryExpenses = Object.entries(categoryExpenseMap).map(
    ([cat, amt]) => ({
      category: cat,
      amount: amt,
    })
  );

  // Per day expenses trend (for Line Chart)
  const dailyMap = {};
  expenseItemsForCharts.forEach((item) => {
    const dayKey = item.date || 'Unknown';
    dailyMap[dayKey] = (dailyMap[dayKey] || 0) + item.amount;
  });

  const dailyExpenses = Object.entries(dailyMap)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([dayStr, amt]) => ({
      dayLabel: dayStr.slice(-2),
      amount: amt,
    }));

  // Export filtered transactions to CSV
  const handleExportCSV = () => {
    const headers = ['ID', 'Date', 'Title', 'Type', 'Category', 'Amount'];
    const rows = filteredTransactions.map((t) => [
      t.id,
      t.date,
      `"${String(t.title).replace(/"/g, '""')}"`,
      t.type,
      `"${String(t.category).replace(/"/g, '""')}"`,
      t.amount,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join(
      '\n'
    );

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `expense-tracker-${selectedMonth || 'all'}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="et-app">
      <header className="et-header">
        <div>
          <h1>Expense Tracker</h1>
          <p>Track income &amp; expenses, analyze charts, filter records, and export CSV</p>
        </div>
        <button type="button" className="btn-export" onClick={handleExportCSV}>
          Export CSV ({filteredTransactions.length})
        </button>
      </header>

      <main className="et-main">
        {/* Monthly Summary */}
        <section className="summary-grid">
          <div className="summary-card income-card">
            <span>Monthly Income</span>
            <strong>₹{monthlyIncome.toFixed(2)}</strong>
          </div>
          <div className="summary-card expense-card">
            <span>Monthly Expense</span>
            <strong>₹{monthlyExpense.toFixed(2)}</strong>
          </div>
          <div className="summary-card balance-card">
            <span>Net Balance</span>
            <strong>₹{monthlySavings.toFixed(2)}</strong>
          </div>
        </section>

        {/* Add Transaction / Expense Form */}
        <section className="card-box">
          <h2>Add Income / Expense</h2>
          {formError && <p className="form-error">{formError}</p>}

          <form onSubmit={handleAddTransaction} className="tx-form">
            <div className="field-group">
              <label htmlFor="tx-title">Title</label>
              <input
                id="tx-title"
                type="text"
                placeholder="e.g., Grocery, Bus fare, Freelance"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label htmlFor="tx-type">Type</label>
              <select
                id="tx-type"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>

            <div className="field-group">
              <label htmlFor="tx-category">Category</label>
              <select
                id="tx-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label htmlFor="tx-amount">Amount (₹)</label>
              <input
                id="tx-amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label htmlFor="tx-date">Date</label>
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            <div className="field-group submit-align">
              <button type="submit" className="btn-add-tx">
                + Add Entry
              </button>
            </div>
          </form>
        </section>

        {/* Filter & Search Bar */}
        <section className="card-box filter-bar">
          <div className="field-group">
            <label htmlFor="filter-month">Month</label>
            <select
              id="filter-month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            >
              <option value="All">All Months</option>
              {monthOptions.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="filter-category">Category Filter</label>
            <select
              id="filter-category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="search-tx">Search</label>
            <input
              id="search-tx"
              type="text"
              placeholder="Search title, category, amount..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </section>

        {/* Charts Section: Pie Chart, Bar Chart, Line Chart */}
        <section className="charts-grid">
          <div className="card-box">
            <h3>Expenses by Category (Pie Chart)</h3>
            <CategoryPieChart categoryExpenses={categoryExpenses} />
          </div>

          <div className="card-box">
            <h3>Income vs Expense (Bar Chart)</h3>
            <IncomeExpenseBarChart
              totalIncome={monthlyIncome}
              totalExpense={monthlyExpense}
            />
          </div>

          <div className="card-box">
            <h3>Per Day Expenses Trend (Line Chart)</h3>
            <DailyExpenseLineChart dailyExpenses={dailyExpenses} />
          </div>
        </section>

        {/* Transactions Table / List */}
        <section className="card-box">
          <h2>Transactions ({filteredTransactions.length})</h2>

          {filteredTransactions.length === 0 ? (
            <p className="empty-records">
              No transactions found for the current filter/search.
            </p>
          ) : (
            <div className="table-responsive">
              <table className="tx-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.map((tx) => (
                    <tr key={tx.id}>
                      <td>{tx.date}</td>
                      <td><strong>{tx.title}</strong></td>
                      <td>
                        <span className="cat-pill">{tx.category}</span>
                      </td>
                      <td>
                        <span className={`type-pill ${tx.type}`}>
                          {tx.type === 'income' ? 'Income' : 'Expense'}
                        </span>
                      </td>
                      <td
                        className={
                          tx.type === 'income' ? 'amt-income' : 'amt-expense'
                        }
                      >
                        {tx.type === 'income' ? '+' : '−'}₹{tx.amount.toFixed(2)}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn-delete-tx"
                          onClick={() => handleDeleteTransaction(tx.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;