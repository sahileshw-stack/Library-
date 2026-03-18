import { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';
import '../../css/admin.css';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => { axios.get('/api/admin/users').then(r => setUsers(r.data)); }, []);

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    (u.userId && u.userId.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>Library Members</h1>
          <p>View all registered library users</p>
        </div>

        <div className="table-card">
          <div className="table-header">
            <h3>All Members ({filtered.length})</h3>
            <div className="search-bar">
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search members..." />
            </div>
          </div>
          <table className="data-table">
            <thead>
              <tr><th>Name</th><th>User ID</th><th>Email</th><th>Phone</th><th>Status</th><th>Penalty (₹)</th><th>Joined</th></tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan="7"><div className="empty-state"><div className="empty-icon">👥</div><p>No members found</p></div></td></tr>
              ) : filtered.map(u => (
                <tr key={u._id}>
                  <td><strong>{u.name}</strong></td>
                  <td>{u.userId ? <code style={{ background: '#f3f4f6', padding: '2px 8px', borderRadius: '4px', fontSize: '12px' }}>{u.userId}</code> : <span className="badge badge-warning">Pending</span>}</td>
                  <td>{u.email}</td>
                  <td>{u.phone || '—'}</td>
                  <td><span className={`badge ${u.isApproved ? 'badge-success' : 'badge-warning'}`}>{u.isApproved ? 'Approved' : 'Pending'}</span></td>
                  <td>{u.penaltyBalance > 0 ? <span style={{ color: '#dc2626', fontWeight: 600 }}>₹{u.penaltyBalance}</span> : '—'}</td>
                  <td style={{ fontSize: '12px', color: '#9ca3af' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
