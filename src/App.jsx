import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Loader from './components/UI/Loader';
import AppLayout from './components/Layout/AppLayout';
import LoginPage      from './pages/Auth/LoginPage';
import RegisterPage   from './pages/Auth/RegisterPage';
import DashboardPage  from './pages/Dashboard/DashboardPage';
import BooksPage      from './pages/Books/BooksPage';
import MyBooksPage    from './pages/Books/MyBooksPage';
import SessionsPage   from './pages/Sessions/SessionsPage';
import HistoryPage    from './pages/History/HistoryPage';
import AdminDashboard    from './pages/Admin/AdminDashboard';
import AdminBooksPage    from './pages/Admin/AdminBooksPage';
import AdminSessionsPage from './pages/Admin/AdminSessionsPage';
import AdminRecordsPage  from './pages/Admin/AdminRecordsPage';
import AdminUsersPage    from './pages/Admin/AdminUsersPage';

function RequireAuth({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <Loader fullPage text="Loading your library…" />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

function RequireAdmin({ children }) {
  const { isAdmin, loading, isAuthenticated } = useAuth();
  if (loading) return <Loader fullPage />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
}

function GuestOnly({ children }) {
  const { isAuthenticated, loading, user } = useAuth();
  if (loading) return <Loader fullPage />;
  if (isAuthenticated) return <Navigate to={user?.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login"    element={<GuestOnly><LoginPage /></GuestOnly>} />
      <Route path="/register" element={<GuestOnly><RegisterPage /></GuestOnly>} />

      <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/books"     element={<BooksPage />} />
        <Route path="/my-books"  element={<MyBooksPage />} />
        <Route path="/sessions"  element={<SessionsPage />} />
        <Route path="/history"   element={<HistoryPage />} />

        <Route path="/admin"          element={<RequireAdmin><AdminDashboard /></RequireAdmin>} />
        <Route path="/admin/books"    element={<RequireAdmin><AdminBooksPage /></RequireAdmin>} />
        <Route path="/admin/sessions" element={<RequireAdmin><AdminSessionsPage /></RequireAdmin>} />
        <Route path="/admin/records"  element={<RequireAdmin><AdminRecordsPage /></RequireAdmin>} />
        <Route path="/admin/users"    element={<RequireAdmin><AdminUsersPage /></RequireAdmin>} />
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
