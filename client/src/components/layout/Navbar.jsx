import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { LogOut, User } from 'lucide-react';
import { logout } from '../../store/slices/authSlice';

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div style={{ fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
        Personal Finance & Budget Tracker
      </div>

      <div className="navbar-user">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600, fontSize: '0.92rem' }}>
          <User size={16} />
          {user?.name}
        </span>
        <span className="role-badge">{user?.role}</span>
        <button type="button" className="btn btn-outline" onClick={handleLogout}>
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </header>
  );
};

export default Navbar;