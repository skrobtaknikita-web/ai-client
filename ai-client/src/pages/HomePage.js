import React from 'react';
import { Link } from 'react-router-dom';
import { SERVICES } from '../api';

const ICONS = {
  chatterblast: '💬',
  dreamweaver: '🎨',
  mindreader: '🔍',
};

export default function HomePage() {
  const sorted = [...SERVICES].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">AI Services</h1>
        <p className="page-subtitle">Выберите сервис для работы с искусственным интеллектом</p>
      </div>
      <div className="service-grid">
        {sorted.map((service) => (
          <Link key={service.id} to={service.path} className="service-card">
            <div className="service-card-icon">{ICONS[service.id]}</div>
            <div className="service-card-name">{service.name}</div>
            <div className="service-card-desc">{service.description}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
