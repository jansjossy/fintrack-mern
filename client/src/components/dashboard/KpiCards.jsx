import { Wallet, TrendingUp, TrendingDown, PiggyBank } from 'lucide-react';

const formatINR = (amount = 0) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);

const KpiCards = ({ kpis }) => {
  const cards = [
    {
      label: 'All-Time Net Balance',
      value: kpis.allTimeNetBalance,
      subtext: `Income ${formatINR(kpis.allTimeIncome)} · Expense ${formatINR(kpis.allTimeExpense)}`,
      icon: Wallet,
      accent: '#2563eb',
      bg: '#dbeafe',
    },
    {
      label: 'Monthly Income',
      value: kpis.monthlyIncome,
      subtext: 'Selected month inflow',
      icon: TrendingUp,
      accent: '#16a34a',
      bg: '#dcfce7',
    },
    {
      label: 'Monthly Expenses',
      value: kpis.monthlyExpense,
      subtext: 'Selected month outflow',
      icon: TrendingDown,
      accent: '#dc2626',
      bg: '#fee2e2',
    },
    {
      label: 'Monthly Net Savings',
      value: kpis.monthlyNetSavings,
      subtext: kpis.monthlyNetSavings >= 0 ? 'Positive cash flow' : 'Spending exceeded income',
      icon: PiggyBank,
      accent: kpis.monthlyNetSavings >= 0 ? '#0d9488' : '#d97706',
      bg: kpis.monthlyNetSavings >= 0 ? '#ccfbf1' : '#fef3c7',
    },
  ];

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
        gap: '1rem',
        marginBottom: '1.5rem',
      }}
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.label} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                {card.label}
              </span>
              <span
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: card.bg,
                  color: card.accent,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon size={18} />
              </span>
            </div>

            <div style={{ fontSize: '1.55rem', fontWeight: 700, color: 'var(--text)' }}>
              {formatINR(card.value)}
            </div>

            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{card.subtext}</div>
          </div>
        );
      })}
    </div>
  );
};

export default KpiCards;