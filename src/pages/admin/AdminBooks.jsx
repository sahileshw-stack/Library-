import { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';
import '../../css/admin.css';

export default function AdminBooks() {
  const [books, setBooks] = useState([]);
  const [rows, setRows] = useState([]);
  const [booksOut, setBooksOut] = useState([]);
  const [tab, setTab] = useState('books');

  useEffect(() => {
    axios.get('/api/admin/books').then(r => setBooks(r.data));
    axios.get('/api/admin/book-rows').then(r => setRows(r.data));
    axios.get('/api/admin/books-out').then(r => setBooksOut(r.data));
  }, []);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>Library Inventory</h1>
          <p>View all books, rows, and current borrowings</p>
        </div>
        <div className="alert alert-info">ℹ️ Admin can view books and rows but cannot add or edit them — only librarians can do that.</div>

        <div className="tabs">
          <button className={`tab-btn ${tab === 'books' ? 'active' : ''}`} onClick={() => setTab('books')}>📚 Books ({books.length})</button>
          <button className={`tab-btn ${tab === 'rows' ? 'active' : ''}`} onClick={() => setTab('rows')}>🗄️ Book Rows ({rows.length})</button>
          <button className={`tab-btn ${tab === 'out' ? 'active' : ''}`} onClick={() => setTab('out')}>🚶 Currently Out ({booksOut.length})</button>
        </div>

        {tab === 'books' && (
          <div className="table-card">
            <div className="table-header"><h3>All Books</h3></div>
            <table className="data-table">
              <thead>
                <tr><th>Title</th><th>Author</th><th>Category</th><th>Row</th><th>Total</th><th>Available</th></tr>
              </thead>
              <tbody>
                {books.map(b => (
                  <tr key={b._id}>
                    <td><strong>{b.title}</strong></td>
                    <td>{b.author}</td>
                    <td><span className="badge badge-info">{b.category || '—'}</span></td>
                    <td>{b.row?.rowName || '—'}</td>
                    <td>{b.totalCopies}</td>
                    <td><span className={`badge ${b.availableCopies > 0 ? 'badge-success' : 'badge-danger'}`}>{b.availableCopies}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'rows' && (
          <div>
            {rows.map(row => (
              <div key={row._id} className="row-card">
                <div className="row-info">
                  <h4>{row.rowName}</h4>
                  <div className="row-code">Code: {row.rowCode} · {row.category}</div>
                  {row.description && <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>{row.description}</div>}
                </div>
                <div className="row-stats">
                  <div className="row-stat"><strong>{row.bookCount || 0}</strong>Books</div>
                  <div className="row-stat"><strong>{row.booksOut || 0}</strong>Out</div>
                  <div className="row-stat"><strong>{row.capacity}</strong>Capacity</div>
                </div>
              </div>
            ))}
            {rows.length === 0 && <div className="empty-state"><div className="empty-icon">🗄️</div><p>No book rows created yet</p></div>}
          </div>
        )}

        {tab === 'out' && (
          <div className="table-card">
            <div className="table-header"><h3>Books Currently Out of Library</h3></div>
            <table className="data-table">
              <thead>
                <tr><th>Book</th><th>Author</th><th>Borrower</th><th>User ID</th><th>Issue Date</th><th>Due Date</th><th>Status</th></tr>
              </thead>
              <tbody>
                {booksOut.length === 0 ? (
                  <tr><td colSpan="7"><div className="empty-state"><div className="empty-icon">📚</div><p>All books are in the library</p></div></td></tr>
                ) : booksOut.map(issue => {
                  const overdue = new Date() > new Date(issue.dueDate);
                  return (
                    <tr key={issue._id}>
                      <td><strong>{issue.book?.title}</strong></td>
                      <td>{issue.book?.author}</td>
                      <td>{issue.user?.name}</td>
                      <td><code style={{ fontSize: '11px' }}>{issue.user?.userId}</code></td>
                      <td style={{ fontSize: '12px' }}>{new Date(issue.issueDate).toLocaleDateString()}</td>
                      <td style={{ fontSize: '12px' }}>{new Date(issue.dueDate).toLocaleDateString()}</td>
                      <td><span className={`badge ${overdue ? 'badge-danger' : 'badge-success'}`}>{overdue ? 'Overdue' : 'On Time'}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
