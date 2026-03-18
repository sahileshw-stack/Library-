import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import Sidebar from '../../components/Sidebar';

// ─────────────────────────────────────────────
//  CATEGORY LIST
// ─────────────────────────────────────────────
const CATEGORIES = [
  'Fiction', 'Non-Fiction', 'Science', 'History',
  'Technology', 'Arts', 'Children', 'Reference',
  'Magazines', 'Other'
];

export default function LibrarianBooks() {

  // ─────────────────────────────────────────────
  //  STATE
  // ─────────────────────────────────────────────
  const [books, setBooks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editBook, setEditBook] = useState(null);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({
    title: '', author: '', isbn: '', publisher: '',
    publishYear: '', category: '', customCategory: '',
    totalCopies: 1, row: '', description: ''
  });

  useEffect(() => { fetchBooks(); }, []);

  // ─────────────────────────────────────────────
  //  FETCH BOOKS
  // ─────────────────────────────────────────────
  const fetchBooks = () =>
    axios.get('/api/librarian/books').then(r => setBooks(r.data));

  // ─────────────────────────────────────────────
  //  OPEN ADD MODAL
  // ─────────────────────────────────────────────
  const openAdd = () => {
    setEditBook(null);
    setForm({
      title: '', author: '', isbn: '', publisher: '',
      publishYear: '', category: '', customCategory: '',
      totalCopies: 1, row: '', description: ''
    });
    setShowModal(true);
  };

  // ─────────────────────────────────────────────
  //  OPEN EDIT MODAL
  // ─────────────────────────────────────────────
  const openEdit = (book) => {
    setEditBook(book);
    const cat = book.category || '';
    const isCustom = cat && !CATEGORIES.includes(cat);
    setForm({
      title: book.title,
      author: book.author,
      isbn: book.isbn || '',
      publisher: book.publisher || '',
      publishYear: book.publishYear ? String(book.publishYear) : '',
      category: isCustom ? 'Other' : cat,
      customCategory: isCustom ? cat : '',
      totalCopies: book.totalCopies,
      row: book.row?.rowName || book.row || '',
      description: book.description || ''
    });
    setShowModal(true);
  };

  // ─────────────────────────────────────────────
  //  SUBMIT (ADD / EDIT)
  // ─────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const finalCategory = form.category === 'Other'
        ? (form.customCategory.trim() || 'Other')
        : form.category;

      const payload = {
        ...form,
        category: finalCategory,
        publishYear: form.publishYear ? parseInt(form.publishYear) : undefined,
        totalCopies: form.totalCopies ? parseInt(form.totalCopies) : 1,
      };
      delete payload.customCategory;

      if (editBook) {
        await axios.put(`/api/librarian/books/${editBook._id}`, payload);
        toast.success('Book updated');
      } else {
        await axios.post('/api/librarian/books', payload);
        toast.success('Book added');
      }
      setShowModal(false);
      fetchBooks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  // ─────────────────────────────────────────────
  //  DELETE BOOK
  // ─────────────────────────────────────────────
  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try {
      await axios.delete(`/api/librarian/books/${id}`);
      toast.success('Book deleted');
      fetchBooks();
    } catch { toast.error('Failed'); }
  };

  // ─────────────────────────────────────────────
  //  SEARCH FILTER
  // ─────────────────────────────────────────────
  const filtered = books.filter(b =>
    b.title.toLowerCase().includes(search.toLowerCase()) ||
    b.author.toLowerCase().includes(search.toLowerCase())
  );

  // ─────────────────────────────────────────────
  //  RENDER
  // ─────────────────────────────────────────────
  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">

        {/* ── PAGE HEADING ── */}
        <div className="page-header">
          <h1>Book Catalog</h1>
          <p>Add and manage all library books</p>
        </div>

        {/* ── BOOKS TABLE ── */}
        <div className="table-card">
          <div className="table-header">
            <h3>All Books ({filtered.length})</h3>
            <div style={{ display: 'flex', gap: '12px' }}>
              <div className="search-bar">
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search books..."
                />
              </div>
              <button className="btn btn-primary" onClick={openAdd}>+ Add Book</button>
            </div>
          </div>

          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>ISBN</th>
                <th>Category</th>
                <th>Row</th>
                <th>Copies</th>
                <th>Available</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="8">
                    <div className="empty-state">
                      <div className="empty-icon">📚</div>
                      <p>No books yet</p>
                    </div>
                  </td>
                </tr>
              ) : filtered.map(b => (
                <tr key={b._id}>
                  <td><strong>{b.title}</strong></td>
                  <td>{b.author}</td>
                  <td style={{ fontSize: '12px' }}>{b.isbn || '—'}</td>
                  <td><span className="badge badge-info">{b.category || '—'}</span></td>
                  <td style={{ fontSize: '12px' }}>{b.row?.rowName || b.row || '—'}</td>
                  <td>{b.totalCopies}</td>
                  <td>
                    <span className={`badge ${b.availableCopies > 0 ? 'badge-success' : 'badge-danger'}`}>
                      {b.availableCopies}
                    </span>
                  </td>
                  <td>
                    <div className="actions">
                      <button className="btn btn-sm btn-secondary" onClick={() => openEdit(b)}>✏️</button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(b._id, b.title)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ── ADD / EDIT MODAL ── */}
        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal" style={{ maxWidth: '600px' }} onClick={e => e.stopPropagation()}>

              {/* Modal Header */}
              <div className="modal-header">
                <h3>{editBook ? 'Edit Book' : 'Add New Book'}</h3>
                <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
              </div>

              <div className="modal-body">
                <form onSubmit={handleSubmit}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>

                    {/* Title */}
                    <div className="form-group">
                      <label>Title *</label>
                      <input
                        value={form.title}
                        onChange={e => setForm({...form, title: e.target.value})}
                        required
                      />
                    </div>

                    {/* Author */}
                    <div className="form-group">
                      <label>Author *</label>
                      <input
                        value={form.author}
                        onChange={e => setForm({...form, author: e.target.value})}
                        required
                      />
                    </div>

                    {/* ISBN */}
                    <div className="form-group">
                      <label>ISBN</label>
                      <input
                        value={form.isbn}
                        onChange={e => setForm({...form, isbn: e.target.value})}
                      />
                    </div>

                    {/* Publisher */}
                    <div className="form-group">
                      <label>Publisher</label>
                      <input
                        value={form.publisher}
                        onChange={e => setForm({...form, publisher: e.target.value})}
                      />
                    </div>

                    {/* Publish Year */}
                    <div className="form-group">
                      <label>Publish Year</label>
                      <input
                        type="number"
                        value={form.publishYear || ''}
                        onChange={e => setForm({...form, publishYear: e.target.value})}
                        placeholder="e.g. 2023"
                      />
                    </div>

                    {/* Total Copies */}
                    <div className="form-group">
                      <label>Total Copies</label>
                      <input
                        type="number"
                        min="1"
                        value={form.totalCopies || ''}
                        onChange={e => setForm({...form, totalCopies: e.target.value})}
                      />
                    </div>

                    {/* ── CATEGORY DROPDOWN ── */}
                    <div className="form-group">
                      <label>Category</label>
                      <select
                        value={form.category}
                        onChange={e => setForm({...form, category: e.target.value, customCategory: ''})}
                      >
                        <option value="">Select category</option>
                        {CATEGORIES.map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>

                    {/* ── BOOK ROW (plain text input) ── */}
                    <div className="form-group">
                      <label>Book Row</label>
                      <input
                        value={form.row}
                        onChange={e => setForm({...form, row: e.target.value})}
                        placeholder="e.g. Shelf A"
                      />
                    </div>

                  </div>

                  {/* ── OTHER CATEGORY NAME BOX (shows only when Other is selected) ── */}
                  {form.category === 'Other' && (
                    <div className="form-group">
                      <label>Specify Category *</label>
                      <input
                        value={form.customCategory}
                        onChange={e => setForm({...form, customCategory: e.target.value})}
                        placeholder="Enter your custom category name..."
                        required
                      />
                    </div>
                  )}

                  {/* Description */}
                  <div className="form-group">
                    <label>Description</label>
                    <textarea
                      value={form.description}
                      onChange={e => setForm({...form, description: e.target.value})}
                      style={{ minHeight: '60px' }}
                    />
                  </div>

                  {/* Footer Buttons */}
                  <div className="modal-footer" style={{ padding: 0, border: 'none' }}>
                    <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                    <button type="submit" className="btn btn-primary">{editBook ? 'Save Changes' : 'Add Book'}</button>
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