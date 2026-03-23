import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ConsultChatPage from './pages/ConsultChatPage';
import DocumentsPage from './pages/DocumentsPage';
import FormPage from './pages/FormPage';
import GeneratingPage from './pages/GeneratingPage';
import PreviewPage from './pages/PreviewPage';
import CompletePage from './pages/CompletePage';
import ReferencesPage from './pages/ReferencesPage';
import LoadingSpinner from './components/LoadingSpinner';

// 인증 보호 라우터
function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return isAuthenticated ? <>{children}</> : <Navigate to="/" replace />;
}

// 이미 로그인된 경우 대시보드로
function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <>{children}</>;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 공개 라우트 */}
        <Route
          path="/"
          element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          }
        />

        {/* 보호 라우트 */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <DashboardPage />
            </PrivateRoute>
          }
        />

        <Route
          path="/consult/new"
          element={
            <PrivateRoute>
              <ConsultChatPage />
            </PrivateRoute>
          }
        />

        <Route
          path="/consult/:id"
          element={
            <PrivateRoute>
              <ConsultChatPage />
            </PrivateRoute>
          }
        />

        <Route
          path="/consult/:id/documents"
          element={
            <PrivateRoute>
              <DocumentsPage />
            </PrivateRoute>
          }
        />

        <Route
          path="/consult/:id/form"
          element={
            <PrivateRoute>
              <FormPage />
            </PrivateRoute>
          }
        />

        <Route
          path="/consult/:id/generating"
          element={
            <PrivateRoute>
              <GeneratingPage />
            </PrivateRoute>
          }
        />

        <Route
          path="/consult/:id/preview"
          element={
            <PrivateRoute>
              <PreviewPage />
            </PrivateRoute>
          }
        />

        <Route
          path="/consult/:id/complete"
          element={
            <PrivateRoute>
              <CompletePage />
            </PrivateRoute>
          }
        />

        <Route
          path="/references"
          element={
            <PrivateRoute>
              <ReferencesPage />
            </PrivateRoute>
          }
        />

        {/* 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
