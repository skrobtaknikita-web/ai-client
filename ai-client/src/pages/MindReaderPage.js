import React, { useState, useRef, useCallback } from 'react';
import { imageRecognitionApi } from '../api';
import ErrorBanner from '../components/ErrorBanner';

export default function MindReaderPage({ token, onRequestToken }) {
  const [file, setFile] = useState(null);
  const [previewSrc, setPreviewSrc] = useState(null);
  const [loading, setLoading] = useState(false);
  const [objects, setObjects] = useState(null);
  const [error, setError] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const imgRef = useRef(null);
  const [imgDimensions, setImgDimensions] = useState({ naturalW: 1, naturalH: 1, renderedW: 1, renderedH: 1 });

  const handleFileSelect = useCallback((selectedFile) => {
    if (!selectedFile) return;
    setFile(selectedFile);
    setObjects(null);
    setError(null);
    const reader = new FileReader();
    reader.onload = (e) => setPreviewSrc(e.target.result);
    reader.readAsDataURL(selectedFile);
  }, []);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f && f.type.startsWith('image/')) handleFileSelect(f);
  };

  const recognize = async () => {
    if (!file || loading) return;
    setError(null);
    setLoading(true);
    setObjects(null);
    try {
      const data = await imageRecognitionApi.recognize(file);
      setObjects(data.objects || []);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleImgLoad = () => {
    const img = imgRef.current;
    if (!img) return;
    setImgDimensions({
      naturalW: img.naturalWidth,
      naturalH: img.naturalHeight,
      renderedW: img.offsetWidth,
      renderedH: img.offsetHeight,
    });
  };

  const scaleX = imgDimensions.renderedW / imgDimensions.naturalW;
  const scaleY = imgDimensions.renderedH / imgDimensions.naturalH;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">🔍 MindReader</h1>
        <p className="page-subtitle">Распознавание объектов — загрузите изображение для анализа</p>
      </div>

      {!token && (
        <div className="token-required">
          <p>Для использования сервиса необходимо указать API-токен</p>
          <button className="btn btn-primary" onClick={onRequestToken}>🔑 Задать токен</button>
        </div>
      )}

      <ErrorBanner error={error} onRequestToken={onRequestToken} />

      <div className="service-panel">
        <div
          className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
        >
          <input
            type="file"
            accept="image/*"
            disabled={!token || loading}
            onChange={(e) => handleFileSelect(e.target.files[0])}
          />
          <div className="upload-zone-icon">🖼️</div>
          <div className="upload-zone-text">
            {file ? (
              <span className="upload-zone-filename">📎 {file.name}</span>
            ) : (
              'Перетащите изображение или нажмите для выбора'
            )}
          </div>
        </div>

        <div className="action-row">
          <button
            className="btn btn-primary"
            onClick={recognize}
            disabled={!token || !file || loading}
          >
            {loading ? (
              <><span className="spinner" style={{ width: 14, height: 14, marginRight: 6 }} />Распознавание...</>
            ) : (
              '🔍 Распознать объекты'
            )}
          </button>
          {file && (
            <button
              className="btn btn-outline"
              onClick={() => { setFile(null); setPreviewSrc(null); setObjects(null); setError(null); }}
              disabled={loading}
            >
              ✕ Сбросить
            </button>
          )}
        </div>

        {loading && (
          <div className="loading-row">
            <span className="spinner" />
            Анализируем изображение...
          </div>
        )}

        {previewSrc && (
          <div className="recognition-output">
            {objects !== null && (
              <div className="recognition-count">
                🎯 Распознано объектов: {objects.length}
              </div>
            )}

            <div className="image-recognition-wrapper">
              <img
                ref={imgRef}
                src={previewSrc}
                alt="Загруженное изображение"
                onLoad={handleImgLoad}
                style={{ maxWidth: '100%', maxHeight: 500, display: 'block', borderRadius: 8 }}
              />
              {objects && objects.map((obj, i) => {
                const bb = obj.bounding_box;
                if (!bb) return null;
                const left = bb.x * scaleX;
                const top = bb.y * scaleY;
                const width = bb.width * scaleX;
                const height = bb.height * scaleY;
                return (
                  <div
                    key={i}
                    className="bbox"
                    style={{ left, top, width, height }}
                  >
                    <span className="bbox-label">
                      {obj.name} {obj.probability !== undefined ? `(${Math.round(obj.probability * 100)}%)` : ''}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
