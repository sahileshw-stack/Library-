import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import Sidebar from '../../components/Sidebar';
import '../../css/admin.css';

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [filter, setFilter] = useState('all');
  const [replies, setReplies] = useState({});

  useEffect(() => { fetchComplaints(); }, []);

  const fetchComplaints = () => {
    axios.get('/api/complaints').then(r => setComplaints(r.data));
  };

  const updateComplaint = async (id, data) => {
    try {
      await axios.patch(`/api/complaints/${id}`, data);
      toast.success('Updated');
      fetchComplaints();
    } catch { toast.error('Failed'); }
  };

  const filtered = filter === 'all' ? complaints : complaints.filter(c => c.status === filter);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>Complaint Inbox</h1>
          <p>Member complaints and feedback — sent directly to admin</p>
        </div>

        <div className="tabs">
          <button className={`tab-btn ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All ({complaints.length})</button>
          <button className={`tab-btn ${filter === 'unread' ? 'active' : ''}`} onClick={() => setFilter('unread')}>Unread ({complaints.filter(c=>c.status==='unread').length})</button>
          <button className={`tab-btn ${filter === 'read' ? 'active' : ''}`} onClick={() => setFilter('read')}>Read</button>
          <button className={`tab-btn ${filter === 'resolved' ? 'active' : ''}`} onClick={() => setFilter('resolved')}>Resolved</button>
        </div>

        {filtered.length === 0 && <div className="empty-state"><div className="empty-icon">📬</div><p>No complaints in this category</p></div>}

        {filtered.map(c => (
          <div key={c._id} className={`complaint-card ${c.status}`}>
            <div className="complaint-meta">
              <div>
                <span className="complaint-from">
                  {c.fromName || 'Anonymous'} {c.fromEmail && <span style={{ color: '#9ca3af', fontWeight: 400 }}>— {c.fromEmail}</span>}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span className="complaint-date">{new Date(c.createdAt).toLocaleString()}</span>
                <span className={`badge ${c.status === 'resolved' ? 'badge-success' : c.status === 'unread' ? 'badge-danger' : 'badge-warning'}`}>{c.status}</span>
              </div>
            </div>
            <div className="complaint-subject">{c.subject}</div>
            <div className="complaint-message">{c.message}</div>
            {c.adminReply && (
              <div style={{ marginTop: '10px', padding: '10px 12px', background: '#f0fdf4', borderRadius: '8px', fontSize: '13px', color: '#065f46' }}>
                <strong>Your reply:</strong> {c.adminReply}
              </div>
            )}
            <div className="complaint-reply-area">
              <textarea
                value={replies[c._id] || c.adminReply || ''}
                onChange={e => setReplies({ ...replies, [c._id]: e.target.value })}
                placeholder="Write a reply..."
              />
              <div className="actions" style={{ marginTop: '8px' }}>
                <button className="btn btn-sm btn-primary" onClick={() => updateComplaint(c._id, { status: 'read', adminReply: replies[c._id] || c.adminReply })}>
                  💬 Save Reply
                </button>
                <button className="btn btn-sm btn-success" onClick={() => updateComplaint(c._id, { status: 'resolved', adminReply: replies[c._id] || c.adminReply })}>
                  ✅ Mark Resolved
                </button>
                {c.status !== 'unread' && (
                  <button className="btn btn-sm btn-ghost" onClick={() => updateComplaint(c._id, { status: 'unread' })}>
                    Mark Unread
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </main>
    </div>
  );
}
