import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import Sidebar from '../../components/Sidebar';

export default function UserBooks() {
  const [books, setBooks] = useState([]);
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState('');
  const [filterRow, setFilterRow] = useState('');

  useEffect(() => {
    axios.get('/api/books').then(r => setBooks(r.data));
    axios.get('/api/books/rows').then(r => setRows(r.data));
  }, []);

  const requestBook = async (bookId, title) => {
    try {
      await axios.post('/api/user/request-book', { bookId });
      toast.success(`Requested "${title}" — awaiting librarian approval`);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const filtered = books.filter(b => {
    const matchSearch = !search || b.title.toLowerCase().includes(search.toLowerCase()) || b.author.toLowerCase().includes(search.toLowerCase());
    const matchRow = !filterRow || b.row?._id === filterRow;
    return matchSearch && matchRow;
  });

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>Browse Books</h1>
          <p>Find and request books from our library collection</p>
        </div>

        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <div className="search-bar" style={{ maxWidth: '360px' }}>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by title or author..." />
          </div>
          <select value={filterRow} onChange={e => setFilterRow(e.target.value)} style={{ padding: '9px 14px', border: '1.5px solid #e2d9c5', borderRadius: '8px', fontSize: '13px', background: '#fdf8f0', outline: 'none', cursor: 'pointer' }}>
            <option value="">All Rows</option>
            {rows.map(r => <option key={r._id} value={r._id}>{r.rowName}</option>)}
          </select>
        </div>

        <div className="table-card">
          <div className="table-header"><h3>{filtered.length} Books Found</h3></div>
          <table className="data-table">
            <thead>
              <tr><th>Title</th><th>Author</th><th>Category</th><th>Row / Location</th><th>Available</th><th>Action</th></tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan="6"><div className="empty-state"><div className="empty-icon">🔍</div><p>No books match your search</p></div></td></tr>
              ) : filtered.map(book => (
                <tr key={book._id}>
                  <td>
                    <strong>{book.title}</strong>
                    {book.publishYear && <span style={{ fontSize: '11px', color: '#9ca3af' }}> ({book.publishYear})</span>}
                  </td>
                  <td>{book.author}</td>
                  <td><span className="badge badge-info">{book.category || '—'}</span></td>
                  <td style={{ fontSize: '12px' }}>
                    {book.row ? <span>{book.row.rowName} <span style={{ color: '#9ca3af' }}>({book.row.rowCode})</span></span> : '—'}
                  </td>
                  <td>
                    <span className={`badge ${book.availableCopies > 0 ? 'badge-success' : 'badge-danger'}`}>
                      {book.availableCopies > 0 ? `${book.availableCopies} available` : 'Not available'}
                    </span>
                  </td>
                  <td>
                    {book.availableCopies > 0 ? (
                      <button className="btn btn-sm btn-primary" onClick={() => requestBook(book._id, book.title)}>
                        📋 Request
                      </button>
                    ) : (
                      <button className="btn btn-sm btn-ghost" disabled>Unavailable</button>
                    )}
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
