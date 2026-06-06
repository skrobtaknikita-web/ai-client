import React, { useState, useEffect } from 'react';

export default function TokenModal({ isOpen, onClose, onSave, currentToken }) {
  const [value, setValue] = useState(currentToken || '');

  useEffect(() => {
    setValue(currentToken || '');
  }, [currentToken, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    localStorage.setItem('api_token', trimmed);
    onSave(trimmed);
    onClose();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSave();
    if (e.key === 'Escape') onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>🔑 API Токен</h2>
        <p>
          Введите ваш API-токен для доступа к сервисам. Токен будет сохранён в браузере
          и автоматически использоваться при каждом запросе.
        </p>
        <input
          type="text"
          placeholder="Введите API токен..."
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          autoFocus
        />
        <div className="modal-buttons">
          {onClose && (
            <button className="btn btn-secondary" onClick={onClose}>
              Отмена
            </button>
          )}
          <button className="btn btn-primary" onClick={handleSave} disabled={!value.trim()}>
            Сохранить
          </button>
        </div>
      </div>
    </div>
  );
}
