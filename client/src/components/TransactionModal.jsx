import { useState, useEffect } from 'react';

const CATEGORIES = {
  expense: ['Food', 'Housing', 'Transport', 'Healthcare', 'Entertainment', 'Shopping', 'Education', 'Other'],
  income: ['Salary', 'Freelance', 'Investment', 'Gift', 'Other'],
};

const CAT_ICONS = {
  Food: '🍔', Housing: '🏠', Transport: '🚗', Healthcare: '💊',
  Entertainment: '🎮', Shopping: '🛍️', Education: '📚', Other: '📌',
  Salary: '💼', Freelance: '💻', Investment: '📈', Gift: '🎁',
};

export default function TransactionModal({ transaction, onSave, onClose }) {
  const isEdit = Boolean(transaction?._id);

  const [form, setForm] = useState({
    title: '', amount: '', type: 'expense',
    category: 'Food',
    date: new Date().toISOString().split('T')[0],
    note: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (transaction) {
      setForm({
        title: transaction.title || '',
        amount: transaction.amount || '',
        type: transaction.type || 'expense',
        category: transaction.category || 'Food',
        date: transaction.date
          ? new Date(transaction.date).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0],
        note: transaction.note || '',
      });
    }
  }, [transaction]);

  const handleTypeChange = (type) =>
    setForm(f => ({ ...f, type, category: CATEGORIES[type][0] }));

  const handleChange = (e) =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async () => {
    if (!form.title.trim()) return setError('Please add a title');
    if (!form.amount || parseFloat(form.amount) <= 0) return setError('Enter a valid amount');
    setLoading(true); setError('');
    try {
      await onSave({ ...form, amount: parseFloat(form.amount) });
      onClose();
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{isEdit ? '✏️ Edit Transaction' : '+ New Transaction'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="type-toggle">
          <button
            className={`type-btn${form.type === 'expense' ? ' active expense' : ''}`}
            onClick={() => handleTypeChange('expense')}
          >📉 Expense</button>
          <button
            className={`type-btn${form.type === 'income' ? ' active income' : ''}`}
            onClick={() => handleTypeChange('income')}
          >📈 Income</button>
        </div>

        {error && <div className="alert alert-error">⚠ {error}</div>}

        <div className="form-group">
          <label>Title</label>
          <input name="title" value={form.title} onChange={handleChange}
            placeholder="e.g. Grocery run, Monthly salary…" />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Amount (₹)</label>
            <input name="amount" type="number" min="0.01" step="0.01"
              value={form.amount} onChange={handleChange} placeholder="0.00" />
          </div>
          <div className="form-group">
            <label>Date</label>
            <input name="date" type="date" value={form.date} onChange={handleChange} />
          </div>
        </div>

        <div className="form-group">
          <label>Category</label>
          <select name="category" value={form.category} onChange={handleChange}>
            {CATEGORIES[form.type].map(cat => (
              <option key={cat} value={cat}>{CAT_ICONS[cat]} {cat}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Note (optional)</label>
          <textarea name="note" value={form.note} onChange={handleChange}
            rows={2} placeholder="Any additional details…" />
        </div>

        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading
              ? <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="loading-spinner" style={{ width: 16, height: 16 }} />Saving…
              </span>
              : isEdit ? 'Update Transaction' : 'Add Transaction'
            }
          </button>
        </div>
      </div>
    </div>
  );
}
