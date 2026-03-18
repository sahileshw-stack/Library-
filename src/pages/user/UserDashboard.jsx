import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar';

export default function UserDashboard() {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);

  useEffect(() => { fetchIssues(); }, []);

  const fetchIssues = () => {
    axios.get('/api/user/my-books').then(r => setIssues(r.data));
  };

  const requestCancel = async (issueId) => {
    try {
      await axios.post(`/api/user/request-penalty-cancel/${issueId}`);
      toast.success('Penalty cancellation request submitted to librarian!');
      fetchIssues();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const activeIssues = issues.filter(i => i.status === 'issued');
  const pending = issues.filter(i => i.status === 'pending_approval');
  const history = issues.filter(i => i.status === 'returned');
  const totalPenalty = activeIssues.reduce((sum, i) => sum + (i.penaltyAmount || 0), 0);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>My Library</h1>
          <p>Welcome, {user?.name} · ID: <strong>{user?.userId}</strong></p>
        </div>

        <div className="stats-grid">
          <div className="stat-card" style={{ borderLeft: '4px solid #3b82f6' }}>
            <div className="stat-icon">📖</div>
            <div className="stat-value">{activeIssues.length}</div>
            <div className="stat-label">Books Borrowed</div>
          </div>
          <div className="stat-card" style={{ borderLeft: '4px solid #f59e0b' }}>
            <div className="stat-icon">⏳</div>
            <div className="stat-value">{pending.length}</div>
            <div className="stat-label">Pending Requests</div>
          </div>
          <div className="stat-card" style={{ borderLeft: totalPenalty > 0 ? '4px solid #ef4444' : '4px solid #10b981' }}>
            <div className="stat-icon">💰</div>
            <div className="stat-value">₹{totalPenalty}</div>
            <div className="stat-label">Total Penalty</div>
          </div>
          <div className="stat-card" style={{ borderLeft: '4px solid #8b5cf6' }}>
            <div className="stat-icon">📚</div>
            <div className="stat-value">{history.length}</div>
            <div className="stat-label">Books Returned</div>
          </div>
        </div>

        {pending.length > 0 && (
          <div className="table-card" style={{ marginBottom: '20px' }}>
            <div className="table-header"><h3>⏳ Pending Requests</h3></div>
            <table className="data-table">
              <thead><tr><th>Book</th><th>Author</th><th>Request Date</th><th>Status</th></tr></thead>
              <tbody>
                {pending.map(i => (
                  <tr key={i._id}>
                    <td><strong>{i.book?.title}</strong></td>
                    <td>{i.book?.author}</td>
                    <td style={{ fontSize: '12px' }}>{new Date(i.createdAt).toLocaleDateString()}</td>
                    <td><span className="badge badge-warning">Awaiting Librarian Approval</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="table-card">
          <div className="table-header"><h3>📖 Currently Borrowed</h3></div>
          <table className="data-table">
            <thead>
              <tr><th>Book</th><th>Issue Date</th><th>Due Date</th><th>Days Left</th><th>Penalty</th><th>Cancels Left</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {activeIssues.length === 0 ? (
                <tr><td colSpan="7"><div className="empty-state"><div className="empty-icon">📚</div><p>No books currently borrowed. <a href="/user/books" style={{ color: '#e94560' }}>Browse books →</a></p></div></td></tr>
              ) : activeIssues.map(issue => {
                const now = new Date();
                const due = new Date(issue.dueDate);
                const daysLeft = Math.ceil((due - now) / (1000*60*60*24));
                const overdue = daysLeft < 0;
                const cancelsLeft = 3 - issue.penaltyCancelsUsed;

                return (
                  <tr key={issue._id}>
                    <td><strong>{issue.book?.title}</strong><br /><span style={{ fontSize: '11px', color: '#9ca3af' }}>{issue.book?.author}</span></td>
                    <td style={{ fontSize: '12px' }}>{new Date(issue.issueDate).toLocaleDateString()}</td>
                    <td style={{ fontSize: '12px' }}>{due.toLocaleDateString()}</td>
                    <td>
                      <span className={`badge ${overdue ? 'badge-danger' : daysLeft <= 3 ? 'badge-warning' : 'badge-success'}`}>
                        {overdue ? `${Math.abs(daysLeft)}d overdue` : `${daysLeft}d left`}
                      </span>
                    </td>
                    <td>
                      {issue.penaltyAmount > 0
                        ? <span style={{ color: '#dc2626', fontWeight: 700 }}>₹{issue.penaltyAmount}</span>
                        : <span style={{ color: '#6b7280' }}>—</span>}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '3px' }}>
                        {[1,2,3].map(n => (
                          <div key={n} style={{ width: '18px', height: '18px', borderRadius: '50%', background: n <= issue.penaltyCancelsUsed ? '#ef4444' : '#d1fae5', border: '1.5px solid', borderColor: n <= issue.penaltyCancelsUsed ? '#dc2626' : '#10b981', fontSize: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
                        ))}
                        <span style={{ fontSize: '11px', color: '#6b7280', marginLeft: '4px' }}>{cancelsLeft} left</span>
                      </div>
                    </td>
                    <td>
                      {issue.penaltyAmount > 0 && !issue.cancelRequestPending && cancelsLeft > 0 && (
                        <button className="btn btn-sm btn-gold" onClick={() => requestCancel(issue._id)}>
                          Request Cancel
                        </button>
                      )}
                      {issue.cancelRequestPending && <span className="badge badge-warning">Cancel Pending</span>}
                      {cancelsLeft === 0 && issue.penaltyAmount > 0 && <span className="badge badge-danger">No cancels left</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {history.length > 0 && (
          <div className="table-card" style={{ marginTop: '20px' }}>
            <div className="table-header"><h3>📋 Borrowing History</h3></div>
            <table className="data-table">
              <thead><tr><th>Book</th><th>Issued</th><th>Returned</th></tr></thead>
              <tbody>
                {history.map(i => (
                  <tr key={i._id}>
                    <td><strong>{i.book?.title}</strong></td>
                    <td style={{ fontSize: '12px' }}>{new Date(i.issueDate).toLocaleDateString()}</td>
                    <td style={{ fontSize: '12px' }}>{i.returnDate ? new Date(i.returnDate).toLocaleDateString() : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
