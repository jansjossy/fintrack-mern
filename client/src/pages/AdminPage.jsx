import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Users, UserCheck, UserX, Activity, Search } from 'lucide-react';
import { fetchAdminOverview, toggleUserAccountStatus } from '../store/slices/adminSlice';

const AdminPage = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const dispatch = useDispatch();
  const { user: currentUser } = useSelector((state) => state.auth);
  const { stats, users, loading, error } = useSelector((state) => state.admin);

  useEffect(() => {
    dispatch(fetchAdminOverview());
  }, [dispatch]);

  const handleToggleStatus = (targetUser) => {
    const nextStatus = !targetUser.isActive;
    const actionLabel = nextStatus ? 'activate' : 'deactivate';
    if (!window.confirm(`Are you sure you want to ${actionLabel} ${targetUser.name}'s account?`)) {
      return;
    }
    dispatch(toggleUserAccountStatus({ userId: targetUser._id, isActive: nextStatus }));
  };

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  const statCards = [
    {
      label: 'Total Registered Users',
      value: stats.totalUsers,
      icon: Users,
      accent: '#2563eb',
      bg: '#dbeafe',
    },
    {
      label: 'Active Accounts',
      value: stats.activeUsers,
      icon: UserCheck,
      accent: '#16a34a',
      bg: '#dcfce7',
    },
    {
      label: 'Deactivated Accounts',
      value: stats.inactiveUsers,
      icon: UserX,
      accent: '#dc2626',
      bg: '#fee2e2',
    },
    {
      label: 'Total Platform Transactions',
      value: stats.totalTransactions,
      icon: Activity,
      accent: '#0d9488',
      bg: '#ccfbf1',
    },
  ];

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.55rem', fontWeight: 700 }}>Admin Control Panel</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Monitor platform-wide activity and manage user account access.
        </p>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
          Loading platform metrics...
        </div>
      ) : (
        <>
          {/* 4 Platform Metric Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '1rem',
              marginBottom: '1.5rem',
            }}
          >
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="card"
                  style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-muted)' }}>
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
                  <div style={{ fontSize: '1.6rem', fontWeight: 700 }}>
                    {Number(card.value).toLocaleString('en-IN')}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Registered Users Table */}
          <div className="card">
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.85rem',
                marginBottom: '1.1rem',
              }}
            >
              <div>
                <h2 style={{ fontSize: '1.08rem', fontWeight: 700 }}>Registered Users</h2>
                <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>
                  Only account metadata is displayed; personal financial records remain private.
                </p>
              </div>

              <div style={{ position: 'relative', minWidth: '250px' }}>
                <Search
                  size={16}
                  style={{
                    position: 'absolute',
                    left: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                  }}
                />
                <input
                  type="text"
                  className="form-control"
                  style={{ paddingLeft: '2.15rem' }}
                  placeholder="Search by name or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {filteredUsers.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                No users match &ldquo;{searchQuery}&rdquo;.
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.91rem' }}>
                  <thead>
                    <tr
                      style={{
                        borderBottom: '1px solid var(--border)',
                        textAlign: 'left',
                        color: 'var(--text-muted)',
                      }}
                    >
                      <th style={{ padding: '0.75rem 0.6rem' }}>User</th>
                      <th style={{ padding: '0.75rem 0.6rem' }}>Role</th>
                      <th style={{ padding: '0.75rem 0.6rem' }}>Joined</th>
                      <th style={{ padding: '0.75rem 0.6rem' }}>Status</th>
                      <th style={{ padding: '0.75rem 0.6rem', textAlign: 'right' }}>Access Control</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => {
                      const isSelf = u._id === currentUser?._id;
                      return (
                        <tr key={u._id} style={{ borderBottom: '1px solid var(--border)' }}>
                          <td style={{ padding: '0.8rem 0.6rem' }}>
                            <div style={{ fontWeight: 600 }}>{u.name}</div>
                            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{u.email}</div>
                          </td>

                          <td style={{ padding: '0.8rem 0.6rem' }}>
                            <span
                              style={{
                                padding: '0.2rem 0.6rem',
                                borderRadius: '999px',
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                background: u.role === 'admin' ? '#e0e7ff' : 'var(--surface-muted)',
                                color: u.role === 'admin' ? '#4338ca' : 'var(--text-muted)',
                                border: '1px solid var(--border)',
                              }}
                            >
                              {u.role}
                            </span>
                          </td>

                          <td style={{ padding: '0.8rem 0.6rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                            {new Date(u.createdAt).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </td>

                          <td style={{ padding: '0.8rem 0.6rem' }}>
                            <span
                              style={{
                                padding: '0.22rem 0.6rem',
                                borderRadius: '6px',
                                fontSize: '0.78rem',
                                fontWeight: 700,
                                background: u.isActive ? 'var(--success-bg)' : 'var(--danger-bg)',
                                color: u.isActive ? 'var(--success)' : 'var(--danger)',
                              }}
                            >
                              {u.isActive ? 'Active' : 'Deactivated'}
                            </span>
                          </td>

                          <td style={{ padding: '0.8rem 0.6rem', textAlign: 'right', whiteSpace: 'nowrap' }}>
                            {isSelf ? (
                              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                                Current Admin
                              </span>
                            ) : (
                              <button
                                type="button"
                                className={`btn ${u.isActive ? 'btn-danger' : 'btn-outline'}`}
                                style={{ padding: '0.38rem 0.75rem', fontSize: '0.83rem' }}
                                onClick={() => handleToggleStatus(u)}
                              >
                                {u.isActive ? 'Deactivate' : 'Activate'}
                              </button>
                            )}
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

export default AdminPage;