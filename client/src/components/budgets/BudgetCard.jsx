import { Pencil, Trash2, AlertTriangle, CheckCircle2, Flame } from 'lucide-react';

const STATUS_STYLES = {
  normal: {
    label: 'On Track',
    color: 'var(--success)',
    bg: 'var(--success-bg)',
    barColor: '#16a34a',
    Icon: CheckCircle2,
  },
  approaching: {
    label: 'Approaching Limit',
    color: 'var(--warning)',
    bg: 'var(--warning-bg)',
    barColor: '#d97706',
    Icon: AlertTriangle,
  },
  exceeded: {
    label: 'Exceeded',
    color: 'var(--danger)',
    bg: 'var(--danger-bg)',
    barColor: '#dc2626',
    Icon: Flame,
  },
};

const BudgetCard = ({ budget, onEdit, onDelete }) => {
  const config = STATUS_STYLES[budget.status] || STATUS_STYLES.normal;
  const StatusIcon = config.Icon;
  const clampedWidth = Math.min(100, Math.max(0, budget.usagePercentage));
  const isOver = budget.remaining < 0;

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
      {/* Top Row: Category + Status Badge + Actions */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
        <div>
          <h3 style={{ fontSize: '1.08rem', fontWeight: 700 }}>{budget.category}</h3>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              marginTop: '0.3rem',
              padding: '0.2rem 0.6rem',
              borderRadius: '999px',
              fontSize: '0.76rem',
              fontWeight: 700,
              background: config.bg,
              color: config.color,
            }}
          >
            <StatusIcon size={13} />
            {config.label} ({budget.usagePercentage}%)
          </span>
        </div>

        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button
            type="button"
            className="btn btn-outline"
            style={{ padding: '0.35rem 0.55rem' }}
            onClick={() => onEdit(budget)}
            title="Edit Limit"
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            className="btn btn-danger"
            style={{ padding: '0.35rem 0.55rem' }}
            onClick={() => onDelete(budget._id)}
            title="Delete Budget"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div>
        <div
          style={{
            width: '100%',
            height: '10px',
            background: '#e2e8f0',
            borderRadius: '999px',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${clampedWidth}%`,
              height: '100%',
              background: config.barColor,
              borderRadius: '999px',
              transition: 'width 0.3s ease',
            }}
          />
        </div>
      </div>

      {/* Spent vs Limit & Remaining */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          fontSize: '0.88rem',
          paddingTop: '0.25rem',
          borderTop: '1px solid var(--border)',
        }}
      >
        <div>
          <span style={{ color: 'var(--text-muted)' }}>Spent: </span>
          <strong>₹{Number(budget.actualExpense).toLocaleString('en-IN')}</strong>
          <span style={{ color: 'var(--text-muted)' }}>
            {' '}
            / ₹{Number(budget.limit).toLocaleString('en-IN')}
          </span>
        </div>

        <div style={{ fontWeight: 700, color: isOver ? 'var(--danger)' : 'var(--success)' }}>
          {isOver
            ? `Over by ₹${Math.abs(budget.remaining).toLocaleString('en-IN')}`
            : `₹${Number(budget.remaining).toLocaleString('en-IN')} left`}
        </div>
      </div>
    </div>
  );
};

export default BudgetCard;