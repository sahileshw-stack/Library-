import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import Sidebar from '../../components/Sidebar';
import '../../css/admin.css';

export default function AdminLibrarians() {
  const [librarians, setLibrarians] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [created, setCreated] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchLibrarians(); }, []);

  const fetchLibrarians = () => {
    axios.get('/api/admin/librarians').then(r => setLibrarians(r.data));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post('/api/admin/create-librarian', form);
      setCreated(res.data);
      fetchLibrarians();
      toast.success('Librarian account created!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (id) => {
    try {
      const res = await axios.patch(`/api/admin/librarians/${id}/toggle`);
      toast.success(res.data.message);
      fetchLibrarians();
    } catch {
      toast.error('Failed');
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>Librarians</h1>
          <p>Create and manage librarian accounts</p>
        </div>

        <div className="table-card">
          <div className="table-header">
            <h3>All Librarians</h3>
            <button className="btn btn-primary" onClick={() => { setShowModal(true); setCreated(null); setForm({ name:'',email:'',password:'',phone:'' }); }}>
              + Add Librarian
            </button>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th><th>Librarian ID</th><th>Email</th><th>Phone</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {librarians.length === 0 ? (
                <tr><td colSpan="6"><div className="empty-state"><div className="empty-icon">👨‍💼</div><p>No librarians yet</p></div></td></tr>
              ) : librarians.map(lib => (
                <tr key={lib._id}>
                  <td><strong>{lib.name}</strong></td>
                  <td><code style={{ background: '#f3f4f6', padding: '2px 8px', borderRadius: '4px', fontSize: '12px' }}>{lib.userId}</code></td>
                  <td>{lib.email}</td>
                  <td>{lib.phone || '—'}</td>
                  <td><span className={`badge ${lib.isActive ? 'badge-success' : 'badge-danger'}`}>{lib.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td>
                    <button className={`btn btn-sm ${lib.isActive ? 'btn-danger' : 'btn-success'}`} onClick={() => toggleStatus(lib._id)}>
                      {lib.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div className="modal-overlay" onClick={() => !created && setShowModal(false)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Create Librarian Account</h3>
                <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
              </div>
              <div className="modal-body">
                {!created ? (
                  <form onSubmit={handleCreate}>
                    <div className="form-group"><label>Full Name *</label><input value={form.name} onChange={e => setForm({...form,name:e.target.value})} required /></div>
                    <div className="form-group"><label>Email *</label><input type="email" value={form.email} onChange={e => setForm({...form,email:e.target.value})} required /></div>
                    <div className="form-group"><label>Phone</label><input value={form.phone} onChange={e => setForm({...form,phone:e.target.value})} /></div>
                    <div className="form-group"><label>Initial Password *</label><input type="text" value={form.password} onChange={e => setForm({...form,password:e.target.value})} placeholder="Password to give librarian" required /></div>
                    <div className="modal-footer" style={{ padding: 0, border: 'none', marginTop: '8px' }}>
                      <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                      <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Creating...' : 'Create Account'}</button>
                    </div>
                  </form>
                ) : (
                  <div>
                    <div className="alert alert-success">✅ Librarian account created successfully!</div>
                    <div className="credentials-box">
                      <h4>🔑 Give these credentials to the librarian:</h4>
                      <div className="credential-row"><span className="credential-label">Name</span><span className="credential-value">{created.librarian.name}</span></div>
                      <div className="credential-row"><span className="credential-label">Librarian ID</span><span className="credential-value">{created.librarian.userId}</span></div>
                      <div className="credential-row"><span className="credential-label">Email</span><span className="credential-value">{created.librarian.email}</span></div>
                      <div className="credential-row"><span className="credential-label">Password</span><span className="credential-value">{created.plainPassword}</span></div>
                    </div>
                    <button className="btn btn-primary" style={{ marginTop: '16px', width: '100%' }} onClick={() => setShowModal(false)}>Done</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
