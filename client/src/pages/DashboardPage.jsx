import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Calendar, PlusCircle, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { fetchDashboardSummary } from '../store/slices/reportSlice';
import KpiCards from '../components/dashboard/KpiCards';
import CategoryPieChart from '../components/dashboard/CategoryPieChart';
import CashFlowBarChart from '../components/dashboard/CashFlowBarChart';

const getDefaultMonth = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

const DashboardPage = () => {
  const [selectedMonth, setSelectedMonth] = useState(getDefaultMonth);
  const dispatch = useDispatch();
  const { kpis, categoryBreakdown, sixMonthTrend, recentTransactions, loading, error } = useSelector(
    (state) => state.reports
  );

  useEffect(() => {
    dispatch(fetchDashboardSummary(selectedMonth));
  }, [dispatch, selectedMonth]);

  return (
    <div>
      {/* Header & Month Picker */}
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
          <h1 style={{ fontSize: '1.55rem', fontWeight: 700 }}>Financial Dashboard</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Overview of your balances, monthly spending, and cash flow trends.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <label
            htmlFor="dashboard-month"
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
              id="dashboard-month"
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              style={{ border: 'none', outline: 'none', font: 'inherit', background: 'transparent' }}
            />
          </label>

          <Link to="/transactions" className="btn btn-primary">
            <PlusCircle size={17} />
            Manage Transactions
          </Link>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
          Loading financial analytics...
        </div>
      ) : (
        <>
          {/* 4 KPI Cards */}
          <KpiCards kpis={kpis} />

          {/* Charts Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
              gap: '1.25rem',
              marginBottom: '1.5rem',
            }}
          >
            <CategoryPieChart data={categoryBreakdown} />
            <CashFlowBarChart data={sixMonthTrend} />
          </div>

          {/* Recent 5 Transactions Preview */}
          <div className="card">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1rem',
              }}
            >
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Recent Transactions</h3>
              <Link to="/transactions" style={{ color: 'var(--primary)', fontSize: '0.88rem', fontWeight: 600 }}>
                View all →
              </Link>
            </div>

            {recentTransactions.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                No transactions yet. Head to the Transactions page to log your first income or expense.
              </p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)' }}>
                      <th style={{ padding: '0.65rem 0.5rem' }}>Title</th>
                      <th style={{ padding: '0.65rem 0.5rem' }}>Category</th>
                      <th style={{ padding: '0.65rem 0.5rem' }}>Date</th>
                      <th style={{ padding: '0.65rem 0.5rem', textAlign: 'right' }}>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentTransactions.map((tx) => {
                      const isIncome = tx.type === 'income';
                      return (
                        <tr key={tx._id} style={{ borderBottom: '1px solid var(--border)' }}>
                          <td style={{ padding: '0.75rem 0.5rem', fontWeight: 600 }}>{tx.title}</td>
                          <td style={{ padding: '0.75rem 0.5rem', color: 'var(--text-muted)' }}>{tx.category}</td>
                          <td style={{ padding: '0.75rem 0.5rem', color: 'var(--text-muted)' }}>
                            {new Date(tx.date).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </td>
                          <td
                            style={{
                              padding: '0.75rem 0.5rem',
                              textAlign: 'right',
                              fontWeight: 700,
                              color: isIncome ? 'var(--success)' : 'var(--danger)',
                            }}
                          >
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                              {isIncome ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}
                              {isIncome ? '+' : '-'}₹{Number(tx.amount).toLocaleString('en-IN')}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default DashboardPage;