import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import Sidebar from '../../components/Sidebar';

export default function LibrarianIssues() {

  // ─────────────────────────────────────────────
  //  STATE
  // ─────────────────────────────────────────────
  const [pending, setPending] = useState([]);
  const [issued, setIssued] = useState([]);
  const [received, setReceived] = useState([]);
  const [tab, setTab] = useState('pending');

  useEffect(() => { fetchAll(); }, []);

  // ─────────────────────────────────────────────
  //  FETCH ALL DATA
  // ─────────────────────────────────────────────
  const fetchAll = () => {
    axios.get('/api/librarian/pending-issues').then(r => setPending(r.data));
    axios.get('/api/librarian/issued-books').then(r => setIssued(r.data));
    axios.get('/api/librarian/returned-books').then(r => setReceived(r.data)).catch(() => setReceived([]));
  };

  // ─────────────────────────────────────────────
  //  APPROVE BORROW REQUEST
  // ─────────────────────────────────────────────
  const approve = async (id) => {
    try {
      await axios.patch(`/api/librarian/issues/${id}/approve`);
      toast.success('Book issued!');
      fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  // ─────────────────────────────────────────────
  //  RETURN / RECEIVE BOOK
  // ─────────────────────────────────────────────
  const returnBook = async (id) => {
    if (!window.confirm('Confirm book received from user?')) return;
    try {
      await axios.patch(`/api/librarian/issues/${id}/return`);
      toast.success('Book received and returned successfully!');
      fetchAll();
    } catch { toast.error('Failed'); }
  };

  // ─────────────────────────────────────────────
  //  RENDER
  // ─────────────────────────────────────────────
  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">

        {/* ── PAGE HEADING ── */}
        <div className="page-header">
          <h1>Book Issues</h1>
          <p>Approve borrow requests, process returns and view received books</p>
        </div>

        {/* ── TABS ── */}
        <div className="tabs">
          <button
            className={`tab-btn ${tab === 'pending' ? 'active' : ''}`}
            onClick={() => setTab('pending')}
          >
            ⏳ Pending Requests
            {pending.length > 0 && (
              <span className="badge badge-danger" style={{ marginLeft: '6px' }}>{pending.length}</span>
            )}
          </button>
          <button
            className={`tab-btn ${tab === 'issued' ? 'active' : ''}`}
            onClick={() => setTab('issued')}
          >
            📖 Currently Issued ({issued.length})
          </button>
          <button
            className={`tab-btn ${tab === 'received' ? 'active' : ''}`}
            onClick={() => setTab('received')}
          >
            📥 Received Books ({received.length})
          </button>
        </div>

        {/* ── PENDING REQUESTS TAB ── */}
        {tab === 'pending' && (
          <div className="table-card">
            <div className="table-header"><h3>Borrow Requests</h3></div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Author</th>
                  <th>Member</th>
                  <th>User ID</th>
                  <th>Request Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pending.length === 0 ? (
                  <tr>
                    <td colSpan="6">
                      <div className="empty-state">
                        <div className="empty-icon">✅</div>
                        <p>No pending requests</p>
                      </div>
                    </td>
                  </tr>
                ) : pending.map(issue => (
                  <tr key={issue._id}>
                    <td><strong>{issue.book?.title}</strong></td>
                    <td>{issue.book?.author}</td>
                    <td>{issue.user?.name}</td>
                    <td><code style={{ fontSize: '11px' }}>{issue.user?.userId}</code></td>
                    <td style={{ fontSize: '12px' }}>{new Date(issue.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button className="btn btn-sm btn-success" onClick={() => approve(issue._id)}>
                        ✅ Approve Issue
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ── CURRENTLY ISSUED TAB ── */}
        {tab === 'issued' && (
          <div className="table-card">
            <div className="table-header"><h3>Issued Books</h3></div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Author</th>
                  <th>Member</th>
                  <th>Issue Date</th>
                  <th>Due Date</th>
                  <th>Overdue</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {issued.length === 0 ? (
                  <tr>
                    <td colSpan="7">
                      <div className="empty-state">
                        <div className="empty-icon">📚</div>
                        <p>No books currently issued</p>
                      </div>
                    </td>
                  </tr>
                ) : issued.map(issue => {
                  const overdue = new Date() > new Date(issue.dueDate);
                  const daysLate = overdue
                    ? Math.floor((new Date() - new Date(issue.dueDate)) / (1000 * 60 * 60 * 24))
                    : 0;
                  return (
                    <tr key={issue._id}>
                      <td><strong>{issue.book?.title}</strong></td>
                      <td>{issue.book?.author}</td>
                      <td>
                        {issue.user?.name}{' '}
                        <span style={{ fontSize: '11px', color: '#9ca3af' }}>({issue.user?.userId})</span>
                      </td>
                      <td style={{ fontSize: '12px' }}>{new Date(issue.issueDate).toLocaleDateString()}</td>
                      <td style={{ fontSize: '12px' }}>{new Date(issue.dueDate).toLocaleDateString()}</td>
                      <td>
                        {overdue
                          ? <span className="badge badge-danger">{daysLate}d late · ₹{daysLate * 2}</span>
                          : <span className="badge badge-success">On time</span>}
                      </td>
                      <td>
                        <button className="btn btn-sm btn-primary" onClick={() => returnBook(issue._id)}>
                          📥 Mark Received
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* ── RECEIVED BOOKS TAB ── */}
        {tab === 'received' && (
          <div className="table-card">
            <div className="table-header"><h3>Received Books History</h3></div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Author</th>
                  <th>Member</th>
                  <th>User ID</th>
                  <th>Issue Date</th>
                  <th>Return Date</th>
                  <th>Penalty</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {received.length === 0 ? (
                  <tr>
                    <td colSpan="8">
                      <div className="empty-state">
                        <div className="empty-icon">📥</div>
                        <p>No books received yet</p>
                      </div>
                    </td>
                  </tr>
                ) : received.map(issue => (
                  <tr key={issue._id}>
                    <td><strong>{issue.book?.title}</strong></td>
                    <td>{issue.book?.author}</td>
                    <td>{issue.user?.name}</td>
                    <td><code style={{ fontSize: '11px' }}>{issue.user?.userId}</code></td>
                    <td style={{ fontSize: '12px' }}>{new Date(issue.issueDate).toLocaleDateString()}</td>
                    <td style={{ fontSize: '12px' }}>
                      {issue.returnDate ? new Date(issue.returnDate).toLocaleDateString() : '—'}
                    </td>
                    <td>
                      {issue.penaltyAmount > 0
                        ? <span className="badge badge-danger">₹{issue.penaltyAmount}</span>
                        : <span className="badge badge-success">₹0</span>}
                    </td>
                    <td><span className="badge badge-success">Returned</span></td>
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