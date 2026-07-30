import React from 'react';
import { Link } from 'react-router-dom';
import { Search, User, Menu } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  return (
    <header className="navbar container">
      <div className="nav-left">
        <Link to="/" className="nav-link">ABOUT</Link>
        <Link to="/" className="nav-link">SCIENCE</Link>
        <Link to="/" className="nav-link">SKINCARE</Link>
      </div>
      
      <div className="nav-center">
        <Link to="/" className="logo">AURA</Link>
      </div>
      
      <div className="nav-right">
        <button className="icon-btn"><Search size={18} /> <span>SEARCH</span></button>
        <button className="icon-btn"><User size={18} /> <span>PROFILE</span></button>
        <button className="icon-btn"><Menu size={18} /> <span>MENU</span></button>
      </div>
    </header>
  );
};

export default Navbar;
