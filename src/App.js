import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LegacyApp from './LegacyApp';
import LandingPage from './pages/LandingPage';
import MediaDetailPage from './pages/MediaDetailPage';
import AdminUsers from './pages/AdminUsers';
import ErrorBoundary from './components/ErrorBoundary';

export default function App() {
  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/map" element={<LegacyApp />} />
        <Route path="/board/:id" element={<MediaDetailPage />} />
        <Route path="/dashboard/users" element={<AdminUsers />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ErrorBoundary>
  );
}
