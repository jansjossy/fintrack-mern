import { Search, RotateCcw } from 'lucide-react';

const ALL_CATEGORIES = [
  'Food',
  'Travel',
  'Shopping',
  'Bills & Utilities',
  'Entertainment',
  'Salary',
  'Freelance',
  'Business',
  'Investments',
  'Other',
];

const TransactionFilters = ({ filters, onFilterChange, onReset }) => {
  return (
    <div className="card" style={{ marginBottom: '1.25rem' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
          gap: '0.85rem',
          alignItems: 'end',
        }}
      >
        {/* Keyword Search */}
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem' }}>
            Search
          </label>
          <div style={{ position: 'relative' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: '0.7rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
              }}
            />
            <input
              type="text"
              className="form-control"
              style={{ paddingLeft: '2.1rem' }}
              placeholder="Title or notes..."
              value={filters.search}
              onChange={(e) => onFilterChange('search', e.target.value)}
            />
          </div>
        </div>

        {/* Type Filter */}
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem' }}>
            Type
          </label>
          <select
            className="form-control"
            value={filters.type}
            onChange={(e) => onFilterChange('type', e.target.value)}
          >
            <option value="">All Types</option>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </div>

        {/* Category Filter */}
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem' }}>
            Category
          </label>
          <select
            className="form-control"
            value={filters.category}
            onChange={(e) => onFilterChange('category', e.target.value)}
          >
            <option value="">All Categories</option>
            {ALL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Start Date */}
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem' }}>
            From Date
          </label>
          <input
            type="date"
            className="form-control"
            value={filters.startDate}
            onChange={(e) => onFilterChange('startDate', e.target.value)}
          />
        </div>

        {/* End Date */}
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem' }}>
            To Date
          </label>
          <input
            type="date"
            className="form-control"
            value={filters.endDate}
            onChange={(e) => onFilterChange('endDate', e.target.value)}
          />
        </div>

        {/* Reset Button */}
        <div>
          <button type="button" className="btn btn-outline btn-full" onClick={onReset}>
            <RotateCcw size={15} />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
};

export default TransactionFilters;