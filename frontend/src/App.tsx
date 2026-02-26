import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { IngestPage } from './pages/IngestPage';
import { SearchPage } from './pages/SearchPage';
import { LoginPage } from './pages/LoginPage';
import { ArchivePage } from './pages/ArchivePage';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route path="/" element={
            <ProtectedRoute>
              <Layout><SearchPage /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/ingest" element={
            <ProtectedRoute>
              <Layout><IngestPage /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/archive" element={
            <ProtectedRoute>
              <Layout><ArchivePage /></Layout>
            </ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
