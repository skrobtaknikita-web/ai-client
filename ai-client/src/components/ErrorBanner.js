import React from 'react';

const ERROR_MESSAGES = {
  400: { title: 'Неверный запрос', desc: 'Введённые данные некорректны. Пожалуйста, проверьте ввод и попробуйте снова.' },
  401: { title: 'Недействительный токен', desc: 'API-токен недействителен. Пожалуйста, введите новый токен API.' },
  403: { title: 'Квота исчерпана', desc: 'Вы превысили лимит использования. Подождите до следующего месяца или увеличьте квоту.' },
  503: { title: 'Сервис недоступен', desc: 'Сервис временно недоступен. Пожалуйста, попробуйте позже.' },
};

export default function ErrorBanner({ error, onRequestToken }) {
  if (!error) return null;

  const info = ERROR_MESSAGES[error.status] || {
    title: 'Ошибка',
    desc: error.message || 'Произошла неизвестная ошибка.',
  };

  return (
    <div className="error-banner">
      <span className="error-banner-icon">⚠️</span>
      <div className="error-banner-text">
        <div className="error-banner-title">{info.title}</div>
        <div className="error-banner-desc">
          {info.desc}
          {error.status === 401 && onRequestToken && (
            <span>
              {' '}
              <button
                style={{ background: 'none', border: 'none', color: '#818cf8', cursor: 'pointer', textDecoration: 'underline', padding: 0, font: 'inherit' }}
                onClick={onRequestToken}
              >
                Изменить токен
              </button>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
