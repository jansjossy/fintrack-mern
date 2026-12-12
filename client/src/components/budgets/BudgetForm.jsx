import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const DEFAULT_CATEGORIES = [
  'Food',
  'Travel',
  'Shopping',
  'Bills & Utilities',
  'Entertainment',
  'Other',
];

const BudgetForm = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  selectedMonth,
  categories = DEFAULT_CATEGORIES,
  existingCategories = [],
  loading,
}) => {
  const availableCategories = initialData
    ? categories
    : categories.filter((cat) => !existingCategories.includes(cat));

  const [category, setCategory] = useState(availableCategories[0] || DEFAULT_CATEGORIES[0]);
  const [limit, setLimit] = useState('');

  useEffect(() => {
    if (initialData) {
      setCategory(initialData.category);
      setLimit(initialData.limit ?? '');
    } else {
      const nextAvailable = categories.filter((cat) => !existingCategories.includes(cat));
      setCategory(nextAvailable[0] || categories[0]);
      setLimit('');
    }
  }, [initialData, isOpen, categories, existingCategories]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      category,
      limit: Number(limit),
      month: selectedMonth,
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
      <div className="card" style={{ width: '100%', maxWidth: '430px', padding: '1.5rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1.25rem',
          }}
        >
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>
            {initialData ? `Edit ${initialData.category} Budget` : 'Set Category Budget'}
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
          <div className="form-group">
            <label htmlFor="budget-month">Month</label>
            <input
              id="budget-month"
              type="month"
              className="form-control"
              value={selectedMonth}
              disabled
            />
          </div>

          <div className="form-group">
            <label htmlFor="budget-category">Expense Category</label>
            <select
              id="budget-category"
              className="form-control"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={Boolean(initialData)}
            >
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="budget-limit">Monthly Spending Limit (₹)</label>
            <input
              id="budget-limit"
              type="number"
              min="1"
              step="any"
              className="form-control"
              placeholder="e.g., 5000"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '1.25rem' }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : initialData ? 'Update Limit' : 'Save Budget'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BudgetForm;