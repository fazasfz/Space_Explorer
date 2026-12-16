import { useEffect, useRef } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import GuideFab from './components/GuideFab';
import Header from './components/Header';
import Navigation from './components/Navigation';
import Starfield from './components/Starfield';
import { ToastProvider } from './context/ToastContext';
import CreditsPage from './pages/CreditsPage';
import MySkyPage from './pages/MySkyPage';
import ObservationsPage from './pages/ObservationsPage';
import SpaceGuidePage from './pages/SpaceGuidePage';
import TonightPage from './pages/TonightPage';

function AppShell() {
  const location = useLocation();
  const mainRef = useRef(null);

  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTop = 0;
    }
  }, [location.pathname]);

  const isEdgeToEdge = location.pathname === '/my-sky' || location.pathname === '/guide';

  return (
    <>
      <Starfield />
      <div id="app">
        <Navigation />
        <div id="main-container">
          <Header />
          <main
            id="main-content"
            ref={mainRef}
            className={isEdgeToEdge ? 'main-content-flush' : ''}
          >
            <Routes>
              <Route path="/" element={<Navigate to="/tonight" replace />} />
              <Route path="/tonight" element={<TonightPage />} />
              <Route path="/my-sky" element={<MySkyPage />} />
              <Route path="/observations" element={<ObservationsPage />} />
              <Route path="/guide" element={<SpaceGuidePage />} />
              <Route path="/credits" element={<CreditsPage />} />
              <Route path="*" element={<Navigate to="/tonight" replace />} />
            </Routes>
          </main>
        </div>
      </div>
      <GuideFab />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AppShell />
      </ToastProvider>
    </BrowserRouter>
  );
}
