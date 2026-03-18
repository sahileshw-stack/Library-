import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import Sidebar from '../../components/Sidebar';

export default function LibrarianPenalties() {
  const [requests, setRequests] = useState([]);

  useEffect(() => { fetchRequests(); }, []);

  const fetchRequests = () => {
    axios.get('/api/librarian/penalty-cancel-requests').then(r => setRequests(r.data));
  };

  const approve = async (id) => {
    try {
      await axios.patch(`/api/librarian/issues/${id}/approve-cancel`);
      toast.success('Penalty cancelled!');
      fetchRequests();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const reject = async (id) => {
    try {
      await axios.patch(`/api/librarian/issues/${id}/reject-cancel`);
      toast.success('Request rejected');
      fetchRequests();
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>Penalty Cancellation Requests</h1>
          <p>Review user requests to cancel overdue penalties (max 3 times per book)</p>
        </div>

        <div className="alert alert-info">
          ℹ️ Each user can request penalty cancellation up to <strong>3 times per book</strong>. After 3 cancels, the penalty is permanent.
        </div>

        <div className="table-card">
          <div className="table-header">
            <h3>Pending Requests {requests.length > 0 && <span className="badge badge-warning" style={{ marginLeft: '8px' }}>{requests.length}</span>}</h3>
          </div>
          <table className="data-table">
            <thead>
              <tr><th>Member</th><th>User ID</th><th>Book</th><th>Penalty Amount</th><th>Cancels Used</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {requests.length === 0 ? (
                <tr><td colSpan="6"><div className="empty-state"><div className="empty-icon">💰</div><p>No penalty cancellation requests</p></div></td></tr>
              ) : requests.map(issue => (
                <tr key={issue._id}>
                  <td><strong>{issue.user?.name}</strong></td>
                  <td><code style={{ fontSize: '11px' }}>{issue.user?.userId}</code></td>
                  <td>{issue.book?.title}</td>
                  <td><span style={{ color: '#dc2626', fontWeight: 700, fontSize: '16px' }}>₹{issue.cancelRequestAmount}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                      {[1,2,3].map(n => (
                        <div key={n} style={{ width: '20px', height: '20px', borderRadius: '50%', background: n <= issue.penaltyCancelsUsed ? '#10b981' : '#e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', color: n <= issue.penaltyCancelsUsed ? 'white' : '#9ca3af' }}>
                          {n}
                        </div>
                      ))}
                      <span style={{ fontSize: '11px', color: '#6b7280', marginLeft: '4px' }}>{issue.penaltyCancelsUsed}/3 used</span>
                    </div>
                  </td>
                  <td>
                    <div className="actions">
                      <button className="btn btn-sm btn-success" onClick={() => approve(issue._id)}>✅ Approve Cancel</button>
                      <button className="btn btn-sm btn-danger" onClick={() => reject(issue._id)}>❌ Reject</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
