import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import Sidebar from '../../components/Sidebar';

export default function LibrarianUsers() {
  const [users, setUsers] = useState([]);
  const [pending, setPending] = useState([]);
  const [tab, setTab] = useState('pending');
  const [approveModal, setApproveModal] = useState(null);
  const [editModal, setEditModal] = useState(null);
  const [approveForm, setApproveForm] = useState({ userId: '', newPassword: '' });
  const [editForm, setEditForm] = useState({});
  const [approved, setApproved] = useState(null);
  const [resetModal, setResetModal] = useState(null);
  const [newPass, setNewPass] = useState('');

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = () => {
    axios.get('/api/librarian/users').then(r => setUsers(r.data));
    axios.get('/api/librarian/pending-users').then(r => setPending(r.data));
  };

  const handleApprove = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`/api/librarian/approve-user/${approveModal._id}`, approveForm);
      setApproved(res.data);
      fetchAll();
      toast.success('User approved!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`/api/librarian/users/${editModal._id}`, editForm);
      toast.success('User updated');
      setEditModal(null);
      fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete user "${name}"?`)) return;
    try {
      await axios.delete(`/api/librarian/users/${id}`);
      toast.success('User deleted');
      fetchAll();
    } catch { toast.error('Failed'); }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.patch(`/api/librarian/users/${resetModal._id}/reset-password`, { newPassword: newPass });
      toast.success('Password reset');
      setResetModal(null);
      alert(`New password for ${resetModal.name}: ${res.data.plainPassword}`);
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>User Management</h1>
          <p>Approve registrations, manage members</p>
        </div>

        <div className="tabs">
          <button className={`tab-btn ${tab === 'pending' ? 'active' : ''}`} onClick={() => setTab('pending')}>
            ⏳ Pending Approvals {pending.length > 0 && <span className="badge badge-danger" style={{ marginLeft: '6px' }}>{pending.length}</span>}
          </button>
          <button className={`tab-btn ${tab === 'all' ? 'active' : ''}`} onClick={() => setTab('all')}>👥 All Members ({users.length})</button>
        </div>

        {tab === 'pending' && (
          <div className="table-card">
            <div className="table-header"><h3>Pending Registrations</h3></div>
            <table className="data-table">
              <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Registered</th><th>Actions</th></tr></thead>
              <tbody>
                {pending.length === 0 ? (
                  <tr><td colSpan="5"><div className="empty-state"><div className="empty-icon">✅</div><p>No pending approvals</p></div></td></tr>
                ) : pending.map(u => (
                  <tr key={u._id}>
                    <td><strong>{u.name}</strong></td>
                    <td>{u.email}</td>
                    <td>{u.phone || '—'}</td>
                    <td style={{ fontSize: '12px' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button className="btn btn-sm btn-success" onClick={() => { setApproveModal(u); setApproved(null); setApproveForm({ userId: '', newPassword: '' }); }}>
                        ✅ Approve & Assign ID
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'all' && (
          <div className="table-card">
            <div className="table-header"><h3>All Members</h3></div>
            <table className="data-table">
              <thead><tr><th>Name</th><th>User ID</th><th>Email</th><th>Phone</th><th>Status</th><th>Penalty</th><th>Actions</th></tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id}>
                    <td><strong>{u.name}</strong></td>
                    <td>{u.userId ? <code style={{ fontSize: '11px', background: '#f3f4f6', padding: '2px 6px', borderRadius: '4px' }}>{u.userId}</code> : '—'}</td>
                    <td>{u.email}</td>
                    <td>{u.phone || '—'}</td>
                    <td><span className={`badge ${u.isApproved ? 'badge-success' : 'badge-warning'}`}>{u.isApproved ? 'Active' : 'Pending'}</span></td>
                    <td>{u.penaltyBalance > 0 ? <span style={{ color: '#dc2626', fontWeight: 600 }}>₹{u.penaltyBalance}</span> : '—'}</td>
                    <td>
                      <div className="actions">
                        <button className="btn btn-sm btn-secondary" onClick={() => { setEditModal(u); setEditForm({ name: u.name, email: u.email, phone: u.phone || '', address: u.address || '', userId: u.userId || '' }); }}>✏️ Edit</button>
                        <button className="btn btn-sm btn-ghost" onClick={() => { setResetModal(u); setNewPass(''); }}>🔑 Reset PW</button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(u._id, u.name)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Approve Modal */}
        {approveModal && (
          <div className="modal-overlay" onClick={() => setApproveModal(null)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Approve: {approveModal.name}</h3>
                <button className="modal-close" onClick={() => setApproveModal(null)}>✕</button>
              </div>
              <div className="modal-body">
                {!approved ? (
                  <form onSubmit={handleApprove}>
                    <p style={{ fontSize: '13px', color: '#6b7280', marginBottom: '16px' }}>Assign a unique User ID and password for this member.</p>
                    <div className="form-group"><label>Assign User ID *</label><input value={approveForm.userId} onChange={e => setApproveForm({...approveForm, userId: e.target.value})} placeholder="e.g. USR0042" required /></div>
                    <div className="form-group"><label>Set Password *</label><input type="text" value={approveForm.newPassword} onChange={e => setApproveForm({...approveForm, newPassword: e.target.value})} placeholder="Password to give user" required /></div>
                    <div className="modal-footer" style={{ padding: 0, border: 'none' }}>
                      <button type="button" className="btn btn-ghost" onClick={() => setApproveModal(null)}>Cancel</button>
                      <button type="submit" className="btn btn-success">Approve User</button>
                    </div>
                  </form>
                ) : (
                  <div>
                    <div className="alert alert-success">✅ User approved successfully!</div>
                    <div className="credentials-box">
                      <h4>🔑 Give these credentials to the user:</h4>
                      <div className="credential-row"><span className="credential-label">User ID</span><span className="credential-value">{approved.userId}</span></div>
                      <div className="credential-row"><span className="credential-label">Password</span><span className="credential-value">{approved.plainPassword}</span></div>
                    </div>
                    <button className="btn btn-primary" style={{ marginTop: '16px', width: '100%' }} onClick={() => setApproveModal(null)}>Done</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Edit Modal */}
        {editModal && (
          <div className="modal-overlay" onClick={() => setEditModal(null)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Edit User</h3>
                <button className="modal-close" onClick={() => setEditModal(null)}>✕</button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleEdit}>
                  <div className="form-group"><label>Name</label><input value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} /></div>
                  <div className="form-group"><label>Email</label><input type="email" value={editForm.email} onChange={e => setEditForm({...editForm, email: e.target.value})} /></div>
                  <div className="form-group"><label>Phone</label><input value={editForm.phone} onChange={e => setEditForm({...editForm, phone: e.target.value})} /></div>
                  <div className="form-group"><label>User ID</label><input value={editForm.userId} onChange={e => setEditForm({...editForm, userId: e.target.value})} /></div>
                  <div className="modal-footer" style={{ padding: 0, border: 'none' }}>
                    <button type="button" className="btn btn-ghost" onClick={() => setEditModal(null)}>Cancel</button>
                    <button type="submit" className="btn btn-primary">Save Changes</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Reset Password Modal */}
        {resetModal && (
          <div className="modal-overlay" onClick={() => setResetModal(null)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Reset Password: {resetModal.name}</h3>
                <button className="modal-close" onClick={() => setResetModal(null)}>✕</button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleResetPassword}>
                  <div className="form-group"><label>New Password *</label><input type="text" value={newPass} onChange={e => setNewPass(e.target.value)} placeholder="Enter new password" required /></div>
                  <div className="modal-footer" style={{ padding: 0, border: 'none' }}>
                    <button type="button" className="btn btn-ghost" onClick={() => setResetModal(null)}>Cancel</button>
                    <button type="submit" className="btn btn-primary">Reset Password</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
