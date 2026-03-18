import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import Login from './pages/Login';
import Register from './pages/Register';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminLibrarians from './pages/admin/AdminLibrarians';
import AdminUsers from './pages/admin/AdminUsers';
import AdminBooks from './pages/admin/AdminBooks';
import AdminComplaints from './pages/admin/AdminComplaints';

import LibrarianDashboard from './pages/librarian/LibrarianDashboard';
import LibrarianUsers from './pages/librarian/LibrarianUsers';
import LibrarianBooks from './pages/librarian/LibrarianBooks';
import LibrarianRows from './pages/librarian/LibrarianRows';
import LibrarianIssues from './pages/librarian/LibrarianIssues';
import LibrarianPenalties from './pages/librarian/LibrarianPenalties';

import UserDashboard from './pages/user/UserDashboard';
import UserBooks from './pages/user/UserBooks';
import ComplaintBox from './pages/ComplaintBox';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to={`/${user.role}`} />;
  return children;
};

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to={`/${user.role}`} /> : <Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/complaint" element={<ComplaintBox />} />

      {/* Admin Routes */}
      <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/librarians" element={<ProtectedRoute roles={['admin']}><AdminLibrarians /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute>} />
      <Route path="/admin/books" element={<ProtectedRoute roles={['admin']}><AdminBooks /></ProtectedRoute>} />
      <Route path="/admin/complaints" element={<ProtectedRoute roles={['admin']}><AdminComplaints /></ProtectedRoute>} />

      {/* Librarian Routes */}
      <Route path="/librarian" element={<ProtectedRoute roles={['librarian']}><LibrarianDashboard /></ProtectedRoute>} />
      <Route path="/librarian/users" element={<ProtectedRoute roles={['librarian']}><LibrarianUsers /></ProtectedRoute>} />
      <Route path="/librarian/books" element={<ProtectedRoute roles={['librarian']}><LibrarianBooks /></ProtectedRoute>} />
      <Route path="/librarian/rows" element={<ProtectedRoute roles={['librarian']}><LibrarianRows /></ProtectedRoute>} />
      <Route path="/librarian/issues" element={<ProtectedRoute roles={['librarian']}><LibrarianIssues /></ProtectedRoute>} />
      <Route path="/librarian/penalties" element={<ProtectedRoute roles={['librarian']}><LibrarianPenalties /></ProtectedRoute>} />

      {/* User Routes */}
      <Route path="/user" element={<ProtectedRoute roles={['user']}><UserDashboard /></ProtectedRoute>} />
      <Route path="/user/books" element={<ProtectedRoute roles={['user']}><UserBooks /></ProtectedRoute>} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <Toaster position="top-right" />
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;
