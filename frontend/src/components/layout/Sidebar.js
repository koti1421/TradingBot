import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Eye, Search, BarChart3 } from 'lucide-react';
import './Sidebar.css';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/watchlist', icon: Eye, label: 'Watchlist' },
  { path: '/search', icon: Search, label: 'Search' },
  { path: '/stock/AAPL', icon: BarChart3, label: 'Quick Analysis' },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        {navItems.map(({ path, icon: Icon, label }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <Icon size={20} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <p className="sidebar-disclaimer">
          For educational purposes only. Not financial advice.
        </p>
      </div>
    </aside>
  );
}
