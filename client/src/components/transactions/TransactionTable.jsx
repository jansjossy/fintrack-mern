import { Pencil, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';

const TransactionTable = ({
  transactions,
  loading,
  currentPage,
  totalPages,
  totalCount,
  onPageChange,
  onEdit,
  onDelete,
}) => {
  if (loading) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
        Loading transactions...
      </div>
    );
  }

  return (
    <div className="card">
      {transactions.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
          No transactions match your current filters.
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.92rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.75rem 0.6rem' }}>Date</th>
                <th style={{ padding: '0.75rem 0.6rem' }}>Title</th>
                <th style={{ padding: '0.75rem 0.6rem' }}>Category</th>
                <th style={{ padding: '0.75rem 0.6rem' }}>Type</th>
                <th style={{ padding: '0.75rem 0.6rem', textAlign: 'right' }}>Amount</th>
                <th style={{ padding: '0.75rem 0.6rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => {
                const isIncome = tx.type === 'income';
                return (
                  <tr key={tx._id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '0.8rem 0.6rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {new Date(tx.date).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>

                    <td style={{ padding: '0.8rem 0.6rem' }}>
                      <div style={{ fontWeight: 600 }}>{tx.title || tx.description || 'Untitled'}</div>
                      {tx.notes && (
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{tx.notes}</div>
                      )}
                    </td>

                    <td style={{ padding: '0.8rem 0.6rem' }}>
                      <span
                        style={{
                          padding: '0.22rem 0.6rem',
                          borderRadius: '999px',
                          background: 'var(--surface-muted)',
                          border: '1px solid var(--border)',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                        }}
                      >
                        {tx.category}
                      </span>
                    </td>

                    <td style={{ padding: '0.8rem 0.6rem' }}>
                      <span
                        style={{
                          padding: '0.2rem 0.55rem',
                          borderRadius: '6px',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          textTransform: 'capitalize',
                          background: isIncome ? 'var(--success-bg)' : 'var(--danger-bg)',
                          color: isIncome ? 'var(--success)' : 'var(--danger)',
                        }}
                      >
                        {tx.type}
                      </span>
                    </td>

                    <td
                      style={{
                        padding: '0.8rem 0.6rem',
                        textAlign: 'right',
                        fontWeight: 700,
                        color: isIncome ? 'var(--success)' : 'var(--danger)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {isIncome ? '+' : '-'}₹{Number(tx.amount).toLocaleString('en-IN')}
                    </td>

                    <td style={{ padding: '0.8rem 0.6rem', textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ padding: '0.35rem 0.55rem', marginRight: '0.4rem' }}
                        onClick={() => onEdit(tx)}
                        title="Edit"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger"
                        style={{ padding: '0.35rem 0.55rem' }}
                        onClick={() => onDelete(tx._id)}
                        title="Delete"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination Footer */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          marginTop: '1rem',
          paddingTop: '0.85rem',
          borderTop: '1px solid var(--border)',
          fontSize: '0.86rem',
          color: 'var(--text-muted)',
        }}
      >
        <span>
          Showing page <strong>{currentPage}</strong> of <strong>{totalPages || 1}</strong> ({totalCount}{' '}
          total entries)
        </span>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            className="btn btn-outline"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(currentPage - 1)}
          >
            <ChevronLeft size={16} />
            Previous
          </button>
          <button
            type="button"
            className="btn btn-outline"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange(currentPage + 1)}
          >
            Next
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TransactionTable;