import { useEffect, useState } from 'react';
import { useTransactions } from '../hooks/useTransactions';
import TransactionModal from '../components/TransactionModal';

const fmt = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

const CAT_ICONS = {
  Food:'🍔', Housing:'🏠', Transport:'🚗', Healthcare:'💊',
  Entertainment:'🎮', Shopping:'🛍️', Education:'📚', Other:'📌',
  Salary:'💼', Freelance:'💻', Investment:'📈', Gift:'🎁',
};

export default function Transactions() {
  const {
    transactions, loading, error,
    fetchTransactions, addTransaction, updateTransaction, deleteTransaction
  } = useTransactions();

  const [showModal, setShowModal] = useState(false);
  const [editTx, setEditTx] = useState(null);
  const [filters, setFilters] = useState({ type: '', startDate: '', endDate: '' });
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    fetchTransactions(Object.fromEntries(Object.entries(filters).filter(([, v]) => v)));
  }, [filters, fetchTransactions]);

  const handleSave = async (data) => {
    if (editTx) await updateTransaction(editTx._id, data);
    else await addTransaction(data);
    setEditTx(null);
    fetchTransactions();
  };

  const handleEdit = (tx) => { setEditTx(tx); setShowModal(true); };

  const handleDelete = async (id) => {
    setDeleting(id);
    try {
      await deleteTransaction(id);
    } finally {
      setDeleting(null);
    }
  };

  const clearFilters = () => setFilters({ type: '', startDate: '', endDate: '' });
  const hasFilters = filters.type || filters.startDate || filters.endDate;

  const totalShown = transactions.reduce((s, t) => {
    return t.type === 'income' ? s + t.amount : s - t.amount;
  }, 0);

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-header-left">
          <h1>Transactions</h1>
          <p>Manage all your income & expenses</p>
        </div>
        <div className="page-header-right">
          <button
            className="btn btn-primary"
            style={{ width: 'auto' }}
            onClick={() => { setEditTx(null); setShowModal(true); }}
          >
            + New Transaction
          </button>
        </div>
      </div>

      {/* Summary strip */}
      <div className="card" style={{ marginBottom: '1.25rem', padding: '1.25rem 1.75rem', display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
        <div>
          <p style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text2)', marginBottom: '0.25rem' }}>Showing</p>
          <p style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: '1.15rem' }}>{transactions.length} transactions</p>
        </div>
        <div style={{ width: 1, height: 36, background: 'var(--border)' }} />
        <div>
          <p style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text2)', marginBottom: '0.25rem' }}>Net in view</p>
          <p style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: '1.15rem', color: totalShown >= 0 ? 'var(--lime)' : 'var(--red)' }}>
            {totalShown >= 0 ? '+' : ''}{fmt(totalShown)}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="filters">
        <select
          className="filter-select"
          value={filters.type}
          onChange={e => setFilters(f => ({ ...f, type: e.target.value }))}
        >
          <option value="">All Types</option>
          <option value="income">📈 Income</option>
          <option value="expense">📉 Expense</option>
        </select>

        <input
          className="filter-input"
          type="date"
          value={filters.startDate}
          onChange={e => setFilters(f => ({ ...f, startDate: e.target.value }))}
        />
        <input
          className="filter-input"
          type="date"
          value={filters.endDate}
          onChange={e => setFilters(f => ({ ...f, endDate: e.target.value }))}
        />

        {hasFilters && (
          <button className="btn btn-ghost btn-sm" onClick={clearFilters}>
            ✕ Clear filters
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">⚠ {error}</div>}

      {/* Transactions */}
      <div className="card">
        {loading ? (
          <div className="loading-dots"><span /><span /><span /></div>
        ) : transactions.length === 0 ? (
          <div className="empty-state">
            <span className="emoji">🔍</span>
            <p>{hasFilters ? 'No transactions match your filters' : 'No transactions yet'}</p>
          </div>
        ) : (
          <div className="transactions-list">
            {transactions.map((tx, i) => (
              <div
                key={tx._id}
                className="transaction-item"
                style={{ animationDelay: `${i * 0.04}s`, opacity: deleting === tx._id ? 0.4 : 1, transition: 'opacity 0.3s, transform 0.22s cubic-bezier(0.4,0,0.2,1)' }}
              >
                <div className={`tx-icon ${tx.type}`}>
                  {CAT_ICONS[tx.category] || (tx.type === 'income' ? '📈' : '📉')}
                </div>

                <div className="tx-info">
                  <p className="tx-title">{tx.title}</p>
                  <p className="tx-meta">
                    <span className="category-badge">{tx.category}</span>
                    · {new Date(tx.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    {tx.note && <>&nbsp;·&nbsp;<span style={{ fontStyle: 'italic', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'inline-block' }}>{tx.note}</span></>}
                  </p>
                </div>

                <span className={`tx-amount ${tx.type}`}>
                  {tx.type === 'income' ? '+' : '−'}{fmt(tx.amount)}
                </span>

                <div className="tx-actions">
                  <button
                    className="btn btn-icon btn-secondary"
                    title="Edit"
                    onClick={() => handleEdit(tx)}
                  >✏️</button>
                  <button
                    className="btn btn-icon btn-danger"
                    title="Delete"
                    onClick={() => handleDelete(tx._id)}
                    disabled={deleting === tx._id}
                  >🗑️</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <TransactionModal
          transaction={editTx}
          onSave={handleSave}
          onClose={() => { setShowModal(false); setEditTx(null); }}
        />
      )}
    </div>
  );
}
