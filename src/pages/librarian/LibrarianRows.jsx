import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import Sidebar from '../../components/Sidebar';

export default function LibrarianRows() {
  const [rows, setRows] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editRow, setEditRow] = useState(null);
  const [form, setForm] = useState({ rowName: '', rowCode: '', category: '', description: '', capacity: 50 });

  useEffect(() => { fetchRows(); }, []);

  const fetchRows = () => {
    axios.get('/api/librarian/book-rows').then(r => setRows(r.data));
  };

  const openAdd = () => {
    setEditRow(null);
    setForm({ rowName: '', rowCode: '', category: '', description: '', capacity: 50 });
    setShowModal(true);
  };

  const openEdit = (row) => {
    setEditRow(row);
    setForm({ rowName: row.rowName, rowCode: row.rowCode, category: row.category, description: row.description || '', capacity: row.capacity });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editRow) {
        await axios.put(`/api/librarian/book-rows/${editRow._id}`, form);
        toast.success('Row updated');
      } else {
        await axios.post('/api/librarian/book-rows', form);
        toast.success('Row created');
      }
      setShowModal(false);
      fetchRows();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete row "${name}"?`)) return;
    try {
      await axios.delete(`/api/librarian/book-rows/${id}`);
      toast.success('Row deleted');
      fetchRows();
    } catch { toast.error('Failed'); }
  };

  const categories = ['Fiction', 'Non-Fiction', 'Science', 'History', 'Technology', 'Arts', 'Children', 'Reference', 'Magazines', 'Other'];

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>Book Rows</h1>
          <p>Create and manage book shelf divisions</p>
        </div>

        <div className="table-card">
          <div className="table-header">
            <h3>All Rows ({rows.length})</h3>
            <button className="btn btn-primary" onClick={openAdd}>+ Add Row</button>
          </div>
          <table className="data-table">
            <thead>
              <tr><th>Row Name</th><th>Code</th><th>Category</th><th>Capacity</th><th>Description</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr><td colSpan="6"><div className="empty-state"><div className="empty-icon">🗄️</div><p>No book rows yet. Create your first row!</p></div></td></tr>
              ) : rows.map(row => (
                <tr key={row._id}>
                  <td><strong>{row.rowName}</strong></td>
                  <td><code style={{ background: '#f3f4f6', padding: '2px 8px', borderRadius: '4px', fontSize: '11px' }}>{row.rowCode}</code></td>
                  <td><span className="badge badge-info">{row.category}</span></td>
                  <td>{row.capacity}</td>
                  <td style={{ fontSize: '12px', color: '#6b7280' }}>{row.description || '—'}</td>
                  <td>
                    <div className="actions">
                      <button className="btn btn-sm btn-secondary" onClick={() => openEdit(row)}>✏️ Edit</button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(row._id, row.rowName)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h3>{editRow ? 'Edit Row' : 'Create Book Row'}</h3>
                <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleSubmit}>
                  <div className="form-group"><label>Row Name *</label><input value={form.rowName} onChange={e => setForm({...form, rowName: e.target.value})} placeholder="e.g. Science Fiction Shelf A" required /></div>
                  <div className="form-group"><label>Row Code *</label><input value={form.rowCode} onChange={e => setForm({...form, rowCode: e.target.value.toUpperCase()})} placeholder="e.g. SCI-A" required /></div>
                  <div className="form-group">
                    <label>Category *</label>
                    <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} required>
                      <option value="">Select category</option>
                      {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group"><label>Capacity</label><input type="number" min="1" value={form.capacity} onChange={e => setForm({...form, capacity: parseInt(e.target.value)})} /></div>
                  <div className="form-group"><label>Description</label><textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Brief description of this row..." style={{ minHeight: '70px' }} /></div>
                  <div className="modal-footer" style={{ padding: 0, border: 'none' }}>
                    <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                    <button type="submit" className="btn btn-primary">{editRow ? 'Save Changes' : 'Create Row'}</button>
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
