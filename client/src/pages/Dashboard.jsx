import { useEffect, useState, useRef } from 'react';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS, ArcElement, Tooltip, Legend,
  CategoryScale, LinearScale, BarElement,
} from 'chart.js';
import { useTransactions } from '../hooks/useTransactions';
import TransactionModal from '../components/TransactionModal';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const fmt = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

const PALETTE = ['#c8ff57','#ff6b6b','#57d9ff','#fbbf24','#a78bfa','#fb923c','#34d399','#f472b6'];

const CAT_ICONS = {
  Food:'🍔', Housing:'🏠', Transport:'🚗', Healthcare:'💊',
  Entertainment:'🎮', Shopping:'🛍️', Education:'📚', Other:'📌',
  Salary:'💼', Freelance:'💻', Investment:'📈', Gift:'🎁',
};

function AnimatedNumber({ value, prefix = '' }) {
  const [display, setDisplay] = useState(0);
  const rafRef = useRef();

  useEffect(() => {
    const start = Date.now();
    const duration = 900;
    const from = 0;
    const to = value;

    const tick = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(from + (to - from) * ease));
      if (progress < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [value]);

  return <>{prefix}{display.toLocaleString('en-IN')}</>;
}

export default function Dashboard() {
  const { transactions, summary, loading, fetchTransactions, addTransaction } = useTransactions();
  const [showModal, setShowModal] = useState(false);
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening');
    fetchTransactions({ limit: 6 });
  }, [fetchTransactions]);

  const doughnutData = {
    labels: summary.categoryBreakdown.map(c => c._id),
    datasets: [{
      data: summary.categoryBreakdown.map(c => c.total),
      backgroundColor: PALETTE,
      borderColor: 'transparent',
      hoverOffset: 8,
    }],
  };

  // Build last-7-days bar data from transactions
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return {
      label: d.toLocaleDateString('en-IN', { weekday: 'short' }),
      dateStr: d.toISOString().split('T')[0],
    };
  });

  const incomeByDay = days.map(d =>
    transactions.filter(t => t.type === 'income' && t.date?.startsWith(d.dateStr)).reduce((s, t) => s + t.amount, 0)
  );
  const expenseByDay = days.map(d =>
    transactions.filter(t => t.type === 'expense' && t.date?.startsWith(d.dateStr)).reduce((s, t) => s + t.amount, 0)
  );

  const barData = {
    labels: days.map(d => d.label),
    datasets: [
      { label: 'Income', data: incomeByDay, backgroundColor: 'rgba(200,255,87,0.7)', borderRadius: 6, borderSkipped: false },
      { label: 'Expense', data: expenseByDay, backgroundColor: 'rgba(255,107,107,0.7)', borderRadius: 6, borderSkipped: false },
    ],
  };

  const chartDefaults = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#9ca3af', font: { family: 'Instrument Sans', size: 12 }, boxWidth: 12, padding: 16 } },
      tooltip: {
        backgroundColor: '#0c0e1a',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        titleColor: '#f0f2ff',
        bodyColor: '#9ca3af',
        padding: 12,
        callbacks: {
          label: (ctx) => ` ₹${ctx.parsed.y?.toLocaleString('en-IN') ?? ctx.parsed.toLocaleString('en-IN')}`,
        },
      },
    },
  };

  const handleAdd = async (data) => {
    await addTransaction(data);
    fetchTransactions({ limit: 6 });
  };

  const maxCategory = summary.categoryBreakdown.reduce((m, c) => Math.max(m, c.total), 0) || 1;

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-header-left">
          <h1>{greeting} 👋</h1>
          <p>Here's your financial overview</p>
        </div>
        <div className="page-header-right">
          <button
            className="btn btn-primary"
            style={{ width: 'auto', gap: '0.4rem' }}
            onClick={() => setShowModal(true)}
          >
            + Add Transaction
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="summary-grid">
        <div className="summary-card income">
          <div className="summary-card-header">
            <div className="summary-card-icon">💹</div>
            <span className="summary-card-trend up">↑ Income</span>
          </div>
          <p className="label">Total Income</p>
          <p className="amount">
            ₹<AnimatedNumber value={summary.income} />
          </p>
          <p className="sublabel">{transactions.filter(t => t.type === 'income').length} transactions</p>
        </div>

        <div className="summary-card expense">
          <div className="summary-card-header">
            <div className="summary-card-icon">💸</div>
            <span className="summary-card-trend down">↓ Expense</span>
          </div>
          <p className="label">Total Expenses</p>
          <p className="amount">
            ₹<AnimatedNumber value={summary.expense} />
          </p>
          <p className="sublabel">{transactions.filter(t => t.type === 'expense').length} transactions</p>
        </div>

        <div className="summary-card balance">
          <div className="summary-card-header">
            <div className="summary-card-icon">⚖️</div>
            <span className="summary-card-trend up" style={summary.balance < 0 ? { background: 'var(--red-dim)', color: 'var(--red)' } : {}}>
              {summary.balance >= 0 ? '✓ Positive' : '⚠ Negative'}
            </span>
          </div>
          <p className="label">Net Balance</p>
          <p className="amount" style={{ color: summary.balance >= 0 ? 'var(--cyan)' : 'var(--red)' }}>
            ₹<AnimatedNumber value={Math.abs(summary.balance)} />
          </p>
          <p className="sublabel">{summary.balance >= 0 ? 'You\'re in the green!' : 'Expenses exceed income'}</p>
        </div>
      </div>

      {/* Charts row */}
      <div className="dashboard-grid">
        <div className="card" style={{ animationDelay: '0.35s' }}>
          <div className="card-header">
            <span className="card-title">
              <span className="card-title-dot" />
              Spending Breakdown
            </span>
          </div>
          <div className="chart-container">
            {summary.categoryBreakdown.length > 0
              ? <Doughnut data={doughnutData} options={{ ...chartDefaults, cutout: '66%' }} />
              : <div className="empty-state"><span className="emoji">🍩</span><p>No expense data yet</p></div>
            }
          </div>
        </div>

        <div className="card" style={{ animationDelay: '0.45s' }}>
          <div className="card-header">
            <span className="card-title">
              <span className="card-title-dot" style={{ background: 'var(--cyan)', boxShadow: '0 0 8px rgba(87,217,255,0.5)' }} />
              7-Day Activity
            </span>
          </div>
          <div className="chart-container">
            <Bar data={barData} options={{
              ...chartDefaults,
              scales: {
                x: { ticks: { color: '#6b7280', font: { family: 'Instrument Sans' } }, grid: { display: false }, border: { display: false } },
                y: { ticks: { color: '#6b7280', font: { family: 'Instrument Sans' } }, grid: { color: 'rgba(255,255,255,0.04)' }, border: { display: false } },
              },
            }} />
          </div>
        </div>

        {/* Category progress bars */}
        {summary.categoryBreakdown.length > 0 && (
          <div className="card" style={{ animationDelay: '0.5s' }}>
            <div className="card-header">
              <span className="card-title">
                <span className="card-title-dot" style={{ background: 'var(--orange)', boxShadow: '0 0 8px rgba(255,159,67,0.5)' }} />
                Top Expense Categories
              </span>
            </div>
            {summary.categoryBreakdown.slice(0, 5).map((cat, i) => (
              <div key={cat._id} className="progress-bar-container">
                <div className="progress-bar-label">
                  <span>{CAT_ICONS[cat._id] || '📌'} {cat._id}</span>
                  <span style={{ fontFamily: 'Syne', fontWeight: 700 }}>{fmt(cat.total)}</span>
                </div>
                <div className="progress-bar-track">
                  <div
                    className="progress-bar-fill"
                    style={{
                      width: `${(cat.total / maxCategory) * 100}%`,
                      background: PALETTE[i % PALETTE.length],
                      animationDelay: `${i * 0.1}s`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Recent transactions */}
        <div className={`card ${summary.categoryBreakdown.length === 0 ? 'col-full' : ''}`} style={{ animationDelay: '0.55s' }}>
          <div className="card-header">
            <span className="card-title">
              <span className="card-title-dot" style={{ background: 'var(--purple)', boxShadow: '0 0 8px rgba(167,139,250,0.5)' }} />
              Recent Activity
            </span>
            <a href="/transactions" style={{ color: 'var(--lime)', fontSize: '0.82rem', fontWeight: 600, textDecoration: 'none' }}>
              View all →
            </a>
          </div>
          {loading ? (
            <div className="loading-dots"><span /><span /><span /></div>
          ) : transactions.length === 0 ? (
            <div className="empty-state">
              <span className="emoji">💸</span>
              <p>No transactions yet — add your first!</p>
            </div>
          ) : (
            <div className="transactions-list">
              {transactions.slice(0, 5).map((tx, i) => (
                <div key={tx._id} className="transaction-item" style={{ animationDelay: `${0.05 * i}s` }}>
                  <div className={`tx-icon ${tx.type}`}>{CAT_ICONS[tx.category] || (tx.type === 'income' ? '📈' : '📉')}</div>
                  <div className="tx-info">
                    <p className="tx-title">{tx.title}</p>
                    <p className="tx-meta">
                      <span className="category-badge">{tx.category}</span>
                      · {new Date(tx.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </p>
                  </div>
                  <span className={`tx-amount ${tx.type}`}>
                    {tx.type === 'income' ? '+' : '−'}{fmt(tx.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showModal && <TransactionModal onSave={handleAdd} onClose={() => setShowModal(false)} />}
    </div>
  );
}
