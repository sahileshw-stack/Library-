import { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';

export default function LibrarianDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    axios.get('/api/librarian/stats').then(r => setStats(r.data));
  }, []);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>Librarian Dashboard</h1>
          <p>Manage users, books, and borrowings</p>
        </div>

        {stats && (
          <div className="stats-grid">
            <div className="stat-card" style={{ borderLeft: '4px solid #f59e0b' }}>
              <div className="stat-icon">⏳</div>
              <div className="stat-value">{stats.pendingUsers}</div>
              <div className="stat-label">Pending Approvals</div>
            </div>
            <div className="stat-card" style={{ borderLeft: '4px solid #10b981' }}>
              <div className="stat-icon">👥</div>
              <div className="stat-value">{stats.totalUsers}</div>
              <div className="stat-label">Active Members</div>
            </div>
            <div className="stat-card" style={{ borderLeft: '4px solid #3b82f6' }}>
              <div className="stat-icon">📚</div>
              <div className="stat-value">{stats.totalBooks}</div>
              <div className="stat-label">Books in Library</div>
            </div>
            <div className="stat-card" style={{ borderLeft: '4px solid #e94560' }}>
              <div className="stat-icon">📖</div>
              <div className="stat-value">{stats.booksOut}</div>
              <div className="stat-label">Books Currently Out</div>
            </div>
            {stats.pendingIssues > 0 && (
              <div className="stat-card" style={{ borderLeft: '4px solid #8b5cf6' }}>
                <div className="stat-icon">📋</div>
                <div className="stat-value">{stats.pendingIssues}</div>
                <div className="stat-label">Issue Requests</div>
              </div>
            )}
            {stats.pendingCancels > 0 && (
              <div className="stat-card" style={{ borderLeft: '4px solid #f97316' }}>
                <div className="stat-icon">💰</div>
                <div className="stat-value">{stats.pendingCancels}</div>
                <div className="stat-label">Penalty Cancels Pending</div>
              </div>
            )}
          </div>
        )}

        <div className="table-card" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '12px' }}>Librarian Responsibilities</h3>
          <ul style={{ fontSize: '14px', color: '#4b5563', lineHeight: '2.2', paddingLeft: '20px' }}>
            <li>Approve/reject user registrations and assign User ID & password</li>
            <li>Create book rows (shelves/divisions) for book organization</li>
            <li>Add and manage books in the library catalog</li>
            <li>Approve book issue requests from users</li>
            <li>Process book returns</li>
            <li>Approve or reject user penalty cancellation requests (max 3 per book)</li>
            <li>Edit or delete user accounts</li>
          </ul>
        </div>
      </main>
    </div>
  );
}
