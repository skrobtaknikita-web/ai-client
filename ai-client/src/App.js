import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import TokenModal from './components/TokenModal';
import HomePage from './pages/HomePage';
import ChatterBlastPage from './pages/ChatterBlastPage';
import DreamWeaverPage from './pages/DreamWeaverPage';
import MindReaderPage from './pages/MindReaderPage';

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('api_token') || '');
  const [tokenModalOpen, setTokenModalOpen] = useState(false);

  useEffect(() => {
    if (!token) {
      setTokenModalOpen(true);
    }
  }, []); // eslint-disable-line

  const handleTokenSave = (t) => {
    setToken(t);
    localStorage.setItem('api_token', t);
  };

  const sharedProps = {
    token,
    onRequestToken: () => setTokenModalOpen(true),
  };

  return (
    <BrowserRouter>
      <div className="app">
        <Navbar token={token} onTokenClick={() => setTokenModalOpen(true)} />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/services/chatterblast" element={<ChatterBlastPage {...sharedProps} />} />
            <Route path="/services/dreamweaver" element={<DreamWeaverPage {...sharedProps} />} />
            <Route path="/services/mindreader" element={<MindReaderPage {...sharedProps} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <TokenModal
          isOpen={tokenModalOpen}
          onClose={token ? () => setTokenModalOpen(false) : null}
          onSave={handleTokenSave}
          currentToken={token}
        />
      </div>
    </BrowserRouter>
  );
}
