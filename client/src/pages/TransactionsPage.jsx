import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Plus } from 'lucide-react';
import {
  fetchTransactions,
  addTransaction,
  editTransaction,
  removeTransaction,
  clearTransactionError,
} from '../store/slices/transactionSlice';
import TransactionFilters from '../components/transactions/TransactionFilters';
import TransactionTable from '../components/transactions/TransactionTable';
import TransactionForm from '../components/transactions/TransactionForm';

const INITIAL_FILTERS = {
  search: '',
  type: '',
  category: '',
  startDate: '',
  endDate: '',
  page: 1,
  limit: 10,
};

const TransactionsPage = () => {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);

  const dispatch = useDispatch();
  const { items, currentPage, totalPages, totalCount, loading, actionLoading, error } = useSelector(
    (state) => state.transactions
  );

  useEffect(() => {
    dispatch(fetchTransactions(filters));
  }, [dispatch, filters]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
      page: 1, // Reset to page 1 whenever filter changes
    }));
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  const handleOpenCreate = () => {
    dispatch(clearTransactionError());
    setEditingTx(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (tx) => {
    dispatch(clearTransactionError());
    setEditingTx(tx);
    setIsModalOpen(true);
  };

  const handleSaveTransaction = async (formData) => {
    if (editingTx) {
      const result = await dispatch(editTransaction({ id: editingTx._id, updatedData: formData }));
      if (!result.error) {
        setIsModalOpen(false);
        setEditingTx(null);
        dispatch(fetchTransactions(filters));
      }
    } else {
      const result = await dispatch(addTransaction(formData));
      if (!result.error) {
        setIsModalOpen(false);
        dispatch(fetchTransactions({ ...filters, page: 1 }));
      }
    }
  };

  const handleDeleteTransaction = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    const result = await dispatch(removeTransaction(id));
    if (!result.error) {
      dispatch(fetchTransactions(filters));
    }
  };

  return (
    <div>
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
          <h1 style={{ fontSize: '1.55rem', fontWeight: 700 }}>Transactions</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Record, search, filter, and manage your income and expense entries.
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
          <Plus size={18} />
          Add Transaction
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}

      <TransactionFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      <TransactionTable
        transactions={items}
        loading={loading}
        currentPage={currentPage}
        totalPages={totalPages}
        totalCount={totalCount}
        onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
        onEdit={handleOpenEdit}
        onDelete={handleDeleteTransaction}
      />

      <TransactionForm
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTx(null);
        }}
        onSubmit={handleSaveTransaction}
        initialData={editingTx}
        loading={actionLoading}
      />
    </div>
  );
};

export default TransactionsPage;