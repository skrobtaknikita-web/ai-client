import React, { useState, useRef, useEffect, useCallback } from 'react';
import { chatApi } from '../api';
import ErrorBanner from '../components/ErrorBanner';

function TypewriterText({ text, isComplete }) {
  const [displayed, setDisplayed] = useState('');
  const [charIndex, setCharIndex] = useState(0);
  const prevTextRef = useRef('');
  const timeoutRef = useRef(null);

  useEffect(() => {
    // If text was reset (new message)
    if (text.length < prevTextRef.current.length) {
      setDisplayed('');
      setCharIndex(0);
    }
    prevTextRef.current = text;
  }, [text]);

  useEffect(() => {
    if (charIndex < text.length) {
      const delay = Math.floor(Math.random() * (20 - 2 + 1)) + 2;
      timeoutRef.current = setTimeout(() => {
        setDisplayed(text.slice(0, charIndex + 1));
        setCharIndex((i) => i + 1);
      }, delay);
    }
    return () => clearTimeout(timeoutRef.current);
  }, [charIndex, text]);

  const showCursor = !isComplete || charIndex < text.length;

  return (
    <span>
      {displayed}
      {showCursor && <span className="cursor-blink" />}
    </span>
  );
}

export default function ChatterBlastPage({ token, onRequestToken }) {
  const [input, setInput] = useState('');
  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState([]); // [{role, text}]
  const [currentBotText, setCurrentBotText] = useState('');
  const [isFinal, setIsFinal] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const pollRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, currentBotText]);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  const startPolling = useCallback((convId) => {
    stopPolling();
    pollRef.current = setInterval(async () => {
      try {
        const data = await chatApi.getResponse(convId);
        setCurrentBotText(data.response || '');
        if (data.is_final) {
          setIsFinal(true);
          setLoading(false);
          stopPolling();
          setMessages((prev) => {
            const last = prev[prev.length - 1];
            if (last && last.role === 'bot') {
              return [...prev.slice(0, -1), { role: 'bot', text: data.response }];
            }
            return [...prev, { role: 'bot', text: data.response }];
          });
          setCurrentBotText('');
        }
      } catch (err) {
        setError(err);
        stopPolling();
        setLoading(false);
        setIsFinal(true);
      }
    }, 1000);
  }, [stopPolling]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const prompt = input.trim();
    setInput('');
    setError(null);
    setLoading(true);
    setIsFinal(false);
    setCurrentBotText('');

    setMessages((prev) => [...prev, { role: 'user', text: prompt }]);

    try {
      let data;
      if (!conversationId) {
        data = await chatApi.startConversation(prompt);
        setConversationId(data.conversation_id);
      } else {
        data = await chatApi.continueConversation(conversationId, prompt);
      }

      setCurrentBotText(data.response || '');

      if (data.is_final) {
        setMessages((prev) => [...prev, { role: 'bot', text: data.response }]);
        setCurrentBotText('');
        setIsFinal(true);
        setLoading(false);
      } else {
        startPolling(data.conversation_id || conversationId);
      }
    } catch (err) {
      setError(err);
      setLoading(false);
      setIsFinal(true);
    }
  };

  const startNewConversation = () => {
    stopPolling();
    setConversationId(null);
    setMessages([]);
    setCurrentBotText('');
    setIsFinal(true);
    setLoading(false);
    setError(null);
    setInput('');
  };

  useEffect(() => () => stopPolling(), [stopPolling]);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">💬 ChatterBlast</h1>
        <p className="page-subtitle">Умный чат-бот — задайте любой вопрос</p>
      </div>

      {!token && (
        <div className="token-required">
          <p>Для использования сервиса необходимо указать API-токен</p>
          <button className="btn btn-primary" onClick={onRequestToken}>🔑 Задать токен</button>
        </div>
      )}

      <ErrorBanner error={error} onRequestToken={onRequestToken} />

      <div className="service-panel">
        {messages.length > 0 && (
          <div className="chat-history">
            {messages.map((msg, i) => (
              <div key={i} className={`chat-message ${msg.role}`}>
                <div className="chat-message-label">{msg.role === 'user' ? 'Вы' : 'ChatterBlast'}</div>
                {msg.text}
              </div>
            ))}
            {!isFinal && (
              <div className="chat-message bot">
                <div className="chat-message-label">ChatterBlast</div>
                <TypewriterText text={currentBotText} isComplete={false} />
              </div>
            )}
          </div>
        )}
        <div ref={bottomRef} />

        <div className="input-group">
          <div className="input-row">
            <textarea
              rows={3}
              placeholder="Введите сообщение..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={!token}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
            />
            <button
              className="btn btn-secondary"
              onClick={() => setInput('')}
              disabled={!token || !input}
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
            onClick={sendMessage}
            disabled={!token || !input.trim() || loading}
          >
            {loading ? (
              <><span className="spinner" style={{ width: 14, height: 14, marginRight: 6 }} />Отправка...</>
            ) : (
              '📤 Отправить'
            )}
          </button>
          <button
            className="btn btn-outline"
            onClick={startNewConversation}
            disabled={!token}
          >
            🔄 Новый разговор
          </button>
        </div>
      </div>
    </div>
  );
}
