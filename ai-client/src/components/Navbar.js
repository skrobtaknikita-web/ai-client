import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { SERVICES } from '../api';

export default function Navbar({ token, onTokenClick }) {
  const location = useLocation();

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo">✨ AI Services</Link>
      <div className="navbar-links">
        <Link
          to="/"
          className={`navbar-link ${location.pathname === '/' ? 'active' : ''}`}
        >
          Главная
        </Link>
        {SERVICES.map((s) => (
          <Link
            key={s.id}
            to={s.path}
            className={`navbar-link ${location.pathname === s.path ? 'active' : ''}`}
          >
            {s.name}
          </Link>
        ))}
      </div>
      <button
        className={`navbar-token-btn ${token ? 'has-token' : ''}`}
        onClick={onTokenClick}
      >
        {token ? '✓ Токен задан' : '🔑 Задать токен'}
      </button>
    </nav>
  );
}
