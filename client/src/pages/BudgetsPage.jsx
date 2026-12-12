import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Calendar, Plus, PiggyBank } from 'lucide-react';
import {
  fetchBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
  clearBudgetError,
} from '../store/slices/budgetSlice';
import BudgetCard from '../components/budgets/BudgetCard';
import BudgetForm from '../components/budgets/BudgetForm';

const getDefaultMonth = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

const BudgetsPage = () => {
  const [selectedMonth, setSelectedMonth] = useState(getDefaultMonth);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);

  const dispatch = useDispatch();
  const { items, categories, summary, loading, actionLoading, error } = useSelector(
    (state) => state.budgets
  );

  useEffect(() => {
    dispatch(fetchBudgets(selectedMonth));
  }, [dispatch, selectedMonth]);

  const existingCategories = items.map((b) => b.category);
  const allCategoriesBudgeted = existingCategories.length >= categories.length;

  const handleOpenCreate = () => {
    dispatch(clearBudgetError());
    setEditingBudget(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (budget) => {
    dispatch(clearBudgetError());
    setEditingBudget(budget);
    setIsModalOpen(true);
  };

  const handleSaveBudget = async (formData) => {
    if (editingBudget) {
      const result = await dispatch(
        updateBudget({ id: editingBudget._id, updatedData: { limit: formData.limit } })
      );
      if (!result.error) {
        setIsModalOpen(false);
        setEditingBudget(null);
        dispatch(fetchBudgets(selectedMonth));
      }
    } else {
      const result = await dispatch(createBudget(formData));
      if (!result.error) {
        setIsModalOpen(false);
        dispatch(fetchBudgets(selectedMonth));
      }
    }
  };

  const handleDeleteBudget = async (id) => {
    if (!window.confirm('Remove this category budget?')) return;
    const result = await dispatch(deleteBudget(id));
    if (!result.error) {
      dispatch(fetchBudgets(selectedMonth));
    }
  };

  return (
    <div>
      {/* Header & Month Selector */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.55rem', fontWeight: 700 }}>Monthly Budgets</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Set category spending caps and track real-time usage thresholds.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <label
            htmlFor="budgets-month"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              padding: '0.45rem 0.75rem',
              fontSize: '0.9rem',
              fontWeight: 600,
            }}
          >
            <Calendar size={16} color="var(--primary)" />
            <input
              id="budgets-month"
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              style={{ border: 'none', outline: 'none', font: 'inherit', background: 'transparent' }}
            />
          </label>

          <button
            type="button"
            className="btn btn-primary"
            onClick={handleOpenCreate}
            disabled={allCategoriesBudgeted}
            title={allCategoriesBudgeted ? 'All categories already have budgets for this month' : ''}
          >
            <Plus size={18} />
            Set Budget
          </button>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {/* Monthly Budget Summary Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <div className="card">
          <div style={{ fontSize: '0.83rem', fontWeight: 600, color: 'var(--text-muted)' }}>
            Total Monthly Budget
          </div>
          <div style={{ fontSize: '1.45rem', fontWeight: 700, marginTop: '0.3rem' }}>
            ₹{Number(summary.totalBudgetLimit).toLocaleString('en-IN')}
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.83rem', fontWeight: 600, color: 'var(--text-muted)' }}>
            Total Spent (Budgeted Categories)
          </div>
          <div style={{ fontSize: '1.45rem', fontWeight: 700, marginTop: '0.3rem', color: 'var(--danger)' }}>
            ₹{Number(summary.totalActualSpent).toLocaleString('en-IN')}
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.83rem', fontWeight: 600, color: 'var(--text-muted)' }}>
            Overall Remaining
          </div>
          <div
            style={{
              fontSize: '1.45rem',
              fontWeight: 700,
              marginTop: '0.3rem',
              color: summary.totalRemaining >= 0 ? 'var(--success)' : 'var(--danger)',
            }}
          >
            ₹{Number(summary.totalRemaining).toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Category Budget Cards */}
      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
          Loading budgets...
        </div>
      ) : items.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
          <PiggyBank size={36} color="var(--primary)" style={{ marginBottom: '0.75rem' }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.35rem' }}>
            No budgets set for {selectedMonth}
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.1rem' }}>
            Click <strong>Set Budget</strong> to cap spending for Food, Travel, Shopping, and more.
          </p>
          <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
            <Plus size={17} />
            Create First Budget
          </button>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
            gap: '1.15rem',
          }}
        >
          {items.map((budget) => (
            <BudgetCard
              key={budget._id}
              budget={budget}
              onEdit={handleOpenEdit}
              onDelete={handleDeleteBudget}
            />
          ))}
        </div>
      )}

      <BudgetForm
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingBudget(null);
        }}
        onSubmit={handleSaveBudget}
        initialData={editingBudget}
        selectedMonth={selectedMonth}
        categories={categories}
        existingCategories={existingCategories}
        loading={actionLoading}
      />
    </div>
  );
};

export default BudgetsPage;