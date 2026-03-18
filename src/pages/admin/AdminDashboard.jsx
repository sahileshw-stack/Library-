import { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';
import '../../css/admin.css';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    axios.get('/api/admin/stats').then(r => setStats(r.data));
  }, []);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>Admin Dashboard</h1>
          <p>Overview of your library system</p>
        </div>

        {stats && (
          <div className="stats-grid">
            <div className="stat-card admin-stat-card-accent">
              <div className="stat-icon">👥</div>
              <div className="stat-value">{stats.totalUsers}</div>
              <div className="stat-label">Total Members</div>
            </div>
            <div className="stat-card admin-stat-card-blue">
              <div className="stat-icon">👨‍💼</div>
              <div className="stat-value">{stats.totalLibrarians}</div>
              <div className="stat-label">Librarians</div>
            </div>
            <div className="stat-card admin-stat-card-gold">
              <div className="stat-icon">📚</div>
              <div className="stat-value">{stats.totalBooks}</div>
              <div className="stat-label">Total Books</div>
            </div>
            <div className="stat-card admin-stat-card-green">
              <div className="stat-icon">📖</div>
              <div className="stat-value">{stats.booksAvailable}</div>
              <div className="stat-label">Available Copies</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">🚶</div>
              <div className="stat-value">{stats.booksOut}</div>
              <div className="stat-label">Books Out</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">🗄️</div>
              <div className="stat-value">{stats.totalRows}</div>
              <div className="stat-label">Book Rows</div>
            </div>
            {stats.pendingUsers > 0 && (
              <div className="stat-card" style={{ borderLeft: '4px solid #f59e0b' }}>
                <div className="stat-icon">⏳</div>
                <div className="stat-value">{stats.pendingUsers}</div>
                <div className="stat-label">Pending Approvals</div>
              </div>
            )}
          </div>
        )}

        <div className="table-card" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '12px' }}>Quick Actions</h3>
          <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '16px' }}>As an admin, you can:</p>
          <ul style={{ fontSize: '14px', color: '#4b5563', lineHeight: '2', paddingLeft: '20px' }}>
            <li>Create and manage librarian accounts</li>
            <li>View all library members</li>
            <li>Monitor books, rows, and borrowings</li>
            <li>Read and respond to member complaints</li>
          </ul>
          <div className="alert alert-info" style={{ marginTop: '16px', marginBottom: 0 }}>
            ℹ️ Admin cannot add books or create book rows — those are librarian responsibilities.
          </div>
        </div>
      </main>
    </div>
  );
}
