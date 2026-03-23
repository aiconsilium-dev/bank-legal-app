import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Consult from './pages/Consult';
import Documents from './pages/Documents';
import Form from './pages/Form';
import Generating from './pages/Generating';
import Preview from './pages/Preview';
import Complete from './pages/Complete';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user } = useApp();
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  const { user } = useApp();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/" element={<RequireAuth><Dashboard /></RequireAuth>} />
      <Route path="/consult" element={<RequireAuth><Consult /></RequireAuth>} />
      <Route path="/consult/documents" element={<RequireAuth><Documents /></RequireAuth>} />
      <Route path="/consult/form" element={<RequireAuth><Form /></RequireAuth>} />
      <Route path="/consult/generating" element={<RequireAuth><Generating /></RequireAuth>} />
      <Route path="/consult/preview" element={<RequireAuth><Preview /></RequireAuth>} />
      <Route path="/consult/complete" element={<RequireAuth><Complete /></RequireAuth>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </AppProvider>
  );
}
