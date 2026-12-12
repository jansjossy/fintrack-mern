import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Wallet,
  LayoutDashboard,
  ArrowLeftRight,
  PiggyBank,
  ShieldCheck,
} from 'lucide-react';

const Sidebar = () => {
  const { user } = useSelector((state) => state.auth);

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <Wallet size={24} />
        <span>FinTrack</span>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={18} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink to="/transactions" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <ArrowLeftRight size={18} />
          <span>Transactions</span>
        </NavLink>

        <NavLink to="/budgets" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <PiggyBank size={18} />
          <span>Budgets</span>
        </NavLink>

        {user?.role === 'admin' && (
          <NavLink to="/admin" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <ShieldCheck size={18} />
            <span>Admin Panel</span>
          </NavLink>
        )}
      </nav>
    </aside>
  );
};

export default Sidebar;