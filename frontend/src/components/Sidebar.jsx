import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Sparkles, ScanFace, Grid, Clock, User, Settings, Shirt } from 'lucide-react';
import './Sidebar.css';

const Sidebar = () => {
  const navItems = [
    { path: '/', label: 'Dashboard', icon: Home },
    { path: '/analysis', label: 'Skin Analysis', icon: ScanFace },
    { path: '/vault', label: 'Beauty Vault', icon: Grid },
    { path: '/wardrobe', label: 'Wardrobe Vault', icon: Shirt },
    { path: '/profile', label: 'Profile', icon: User },
    { path: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h1 className="logo">CLIQ</h1>
      </div>
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink 
            key={item.path}
            to={item.path}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <item.icon size={20} strokeWidth={1.5} />
            <span>{item.label}</span>
            <div className="active-indicator"></div>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
