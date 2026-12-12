import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const EXPENSE_CATEGORIES = [
  'Food',
  'Travel',
  'Shopping',
  'Bills & Utilities',
  'Entertainment',
  'Other',
];

const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Business', 'Investments', 'Other'];

const getTodayDate = () => new Date().toISOString().split('T')[0];

const TransactionForm = ({ isOpen, onClose, onSubmit, initialData, loading }) => {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [date, setDate] = useState(getTodayDate());
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setAmount(initialData.amount ?? '');
      setType(initialData.type || 'expense');
      setCategory(initialData.category || EXPENSE_CATEGORIES[0]);
      setDate(initialData.date ? new Date(initialData.date).toISOString().split('T')[0] : getTodayDate());
      setNotes(initialData.notes || '');
    } else {
      setTitle('');
      setAmount('');
      setType('expense');
      setCategory(EXPENSE_CATEGORIES[0]);
      setDate(getTodayDate());
      setNotes('');
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeChange = (newType) => {
    setType(newType);
    const nextList = newType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (!nextList.includes(category)) {
      setCategory(nextList[0]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      title: title.trim(),
      description: title.trim(),
      amount: Number(amount),
      type,
      category,
      date,
      notes: notes.trim(),
    });
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        zIndex: 50,
      }}
    >
      <div
        className="card"
        style={{ width: '100%', maxWidth: '470px', padding: '1.5rem', position: 'relative' }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1.25rem',
          }}
        >
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>
            {initialData ? 'Edit Transaction' : 'New Transaction'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Type Switcher */}
          <div className="form-group">
            <label>Transaction Type</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn"
                onClick={() => handleTypeChange('expense')}
                style={{
                  background: type === 'expense' ? 'var(--danger-bg)' : 'var(--surface-muted)',
                  color: type === 'expense' ? 'var(--danger)' : 'var(--text-muted)',
                  borderColor: type === 'expense' ? '#fca5a5' : 'var(--border)',
                }}
              >
                Expense
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => handleTypeChange('income')}
                style={{
                  background: type === 'income' ? 'var(--success-bg)' : 'var(--surface-muted)',
                  color: type === 'income' ? 'var(--success)' : 'var(--text-muted)',
                  borderColor: type === 'income' ? '#86efac' : 'var(--border)',
                }}
              >
                Income
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="tx-title">Title</label>
            <input
              id="tx-title"
              type="text"
              className="form-control"
              placeholder={type === 'expense' ? 'e.g., Lunch at Paragon' : 'e.g., Monthly Salary'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
            <div className="form-group">
              <label htmlFor="tx-amount">Amount (₹)</label>
              <input
                id="tx-amount"
                type="number"
                min="1"
                step="any"
                className="form-control"
                placeholder="500"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="tx-category">Category</label>
              <select
                id="tx-category"
                className="form-control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="tx-date">Date</label>
            <input
              id="tx-date"
              type="date"
              className="form-control"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="tx-notes">Notes (Optional)</label>
            <input
              id="tx-notes"
              type="text"
              className="form-control"
              placeholder="Add any extra details..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '1.25rem' }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : initialData ? 'Update Transaction' : 'Save Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransactionForm;