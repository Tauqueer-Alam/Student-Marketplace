import React from 'react';
import { NavLink } from 'react-router-dom';
import { BookOpen, Library, Laptop, Home, User, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Navigation.css';

const Navigation = () => {
  const { user } = useAuth();

  const navItems = [
    { path: '/', icon: <BookOpen size={24} />, label: 'Notes' },
    { path: '/books', icon: <Library size={24} />, label: 'Books' },
    { path: '/electronics', icon: <Laptop size={24} />, label: 'Tech' },
    { path: '/hostel', icon: <Home size={24} />, label: 'Hostel' },
    { 
      path: user ? '/profile' : '/login', 
      icon: user ? <User size={24} /> : <LogIn size={24} />, 
      label: user ? 'Profile' : 'Login' 
    },
  ];

  return (
    <nav className="bottom-nav glass-panel">
      <ul className="nav-list">
        {navItems.map((item) => (
          <li key={item.path} className="nav-item">
            <NavLink 
              to={item.path} 
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <div className="icon-wrapper">
                {item.icon}
              </div>
              <span className="nav-label">{item.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default Navigation;
