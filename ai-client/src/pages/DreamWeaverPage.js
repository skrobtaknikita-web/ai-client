import React, { useState, useRef, useEffect, useCallback } from 'react';
import { imageGenApi } from '../api';
import ErrorBanner from '../components/ErrorBanner';

const BASE_URL = 'https://testuser1-task1-3847.infra.wsk17.dev';

function resolveImageUrl(url) {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  return `${BASE_URL}${url}`;
}

export default function DreamWeaverPage({ token, onRequestToken }) {
  const [input, setInput] = useState('');
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [finalImageUrl, setFinalImageUrl] = useState(null);
  const [resourceId, setResourceId] = useState(null);
  const [error, setError] = useState(null);
  const [fadeKey, setFadeKey] = useState(0);
  const pollRef = useRef(null);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  useEffect(() => () => stopPolling(), [stopPolling]);

  const startPolling = useCallback((jobId) => {
    stopPolling();
    pollRef.current = setInterval(async () => {
      try {
        const status = await imageGenApi.getStatus(jobId);
        setProgress(status.progress || 0);
        if (status.image_url) {
          setPreviewUrl(resolveImageUrl(status.image_url));
          setFadeKey((k) => k + 1);
        }
        if (status.status === 'finished') {
          stopPolling();
          const result = await imageGenApi.getResult(jobId);
          setFinalImageUrl(resolveImageUrl(result.image_url));
          setResourceId(result.resource_id);
          setProgress(100);
          setGenerating(false);
        }
      } catch (err) {
        setError(err);
        stopPolling();
        setGenerating(false);
      }
    }, 2000);
  }, [stopPolling]);

  const generate = async () => {
    if (!input.trim() || generating) return;
    setError(null);
    setGenerating(true);
    setProgress(0);
    setPreviewUrl(null);
    setFinalImageUrl(null);
    setResourceId(null);

    try {
      const data = await imageGenApi.generate(input.trim());
      startPolling(data.job_id);
    } catch (err) {
      setError(err);
      setGenerating(false);
    }
  };

  const handleUpscale = async () => {
    if (!resourceId) return;
    setError(null);
    setGenerating(true);
    setProgress(0);
    setFinalImageUrl(null);
    try {
      const data = await imageGenApi.upscale(resourceId);
      startPolling(data.job_id);
    } catch (err) {
      setError(err);
      setGenerating(false);
    }
  };

  const handleZoomIn = async () => {
    if (!resourceId) return;
    setError(null);
    setGenerating(true);
    setProgress(0);
    setFinalImageUrl(null);
    try {
      const data = await imageGenApi.zoomIn(resourceId);
      startPolling(data.job_id);
    } catch (err) {
      setError(err);
      setGenerating(false);
    }
  };

  const handleZoomOut = async () => {
    if (!resourceId) return;
    setError(null);
    setGenerating(true);
    setProgress(0);
    setFinalImageUrl(null);
    try {
      const data = await imageGenApi.zoomOut(resourceId);
      startPolling(data.job_id);
    } catch (err) {
      setError(err);
      setGenerating(false);
    }
  };

  const handleSave = () => {
    const url = finalImageUrl || previewUrl;
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dreamweaver-image.png';
    a.target = '_blank';
    a.click();
  };

  const displayUrl = finalImageUrl || previewUrl;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">🎨 DreamWeaver</h1>
        <p className="page-subtitle">Генератор изображений — создайте картину из текста</p>
      </div>

      {!token && (
        <div className="token-required">
          <p>Для использования сервиса необходимо указать API-токен</p>
          <button className="btn btn-primary" onClick={onRequestToken}>🔑 Задать токен</button>
        </div>
      )}

      <ErrorBanner error={error} onRequestToken={onRequestToken} />

      <div className="service-panel">
        <div className="input-group">
          <div className="input-row">
            <textarea
              rows={3}
              placeholder="Опишите изображение, которое хотите создать..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={!token || generating}
            />
            <button
              className="btn btn-secondary"
              onClick={() => setInput('')}
              disabled={!token || !input || generating}
              title="Очистить"
              style={{ height: '40px', flexShrink: 0 }}
            >
              ✕
            </button>
          </div>
        </div>

        <div className="action-row">
          <button
            className="btn btn-primary"
            onClick={generate}
            disabled={!token || !input.trim() || generating}
          >
            {generating ? (
              <><span className="spinner" style={{ width: 14, height: 14, marginRight: 6 }} />Генерация...</>
            ) : (
              '✨ Создать изображение'
            )}
          </button>
        </div>

        {generating && (
          <div>
            <div className="progress-label">Генерация: {progress}%</div>
            <div className="progress-bar-wrap">
              <div className="progress-bar" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        {displayUrl && (
          <div className="image-output">
            <div className="image-container">
              <img
                key={fadeKey}
                src={displayUrl}
                alt="Сгенерированное изображение"
                className={`generated-image ${!finalImageUrl ? 'fading' : ''}`}
              />
            </div>

            <div className="image-actions">
              <button className="btn btn-success" onClick={handleSave} disabled={generating}>
                💾 Сохранить
              </button>
              {resourceId && (
                <>
                  <button className="btn btn-outline" onClick={handleUpscale} disabled={generating}>
                    ⬆️ Улучшить качество
                  </button>
                  <button className="btn btn-outline" onClick={handleZoomIn} disabled={generating}>
                    🔍+ Увеличить
                  </button>
                  <button className="btn btn-outline" onClick={handleZoomOut} disabled={generating}>
                    🔍− Уменьшить
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
