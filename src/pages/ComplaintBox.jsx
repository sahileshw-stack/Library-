import { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ComplaintBox() {
  const { user } = useAuth();
  const [form, setForm] = useState({ subject: '', message: '', fromName: '', fromEmail: '' });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (user) {
        await axios.post('/api/complaints', { subject: form.subject, message: form.message });
      } else {
        await axios.post('/api/complaints/anonymous', form);
      }
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#fdf8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
      <div style={{ width: '100%', maxWidth: '540px' }}>
        <div style={{ background: '#1a1a2e', borderRadius: '16px 16px 0 0', padding: '28px 32px', textAlign: 'center' }}>
          <div style={{ fontSize: '40px', marginBottom: '8px' }}>📬</div>
          <h2 style={{ fontFamily: 'Playfair Display, serif', color: '#f5a623', fontSize: '24px' }}>Complaint Box</h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', marginTop: '4px' }}>Your complaint goes directly to the library admin</p>
        </div>

        <div style={{ background: 'white', borderRadius: '0 0 16px 16px', padding: '32px', boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }}>
          {submitted ? (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>✅</div>
              <h3 style={{ fontFamily: 'Playfair Display, serif', marginBottom: '8px' }}>Complaint Submitted!</h3>
              <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '20px' }}>Your complaint has been sent to the admin. They will review and respond.</p>
              <Link to={user ? `/${user.role}` : '/login'} style={{ color: '#e94560', textDecoration: 'none', fontWeight: 500 }}>← Back to Dashboard</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              {error && <div className="alert alert-danger">{error}</div>}

              {!user && (
                <>
                  <div className="form-group"><label>Your Name</label><input value={form.fromName} onChange={e => setForm({...form,fromName:e.target.value})} placeholder="Optional" /></div>
                  <div className="form-group"><label>Your Email</label><input type="email" value={form.fromEmail} onChange={e => setForm({...form,fromEmail:e.target.value})} placeholder="Optional — for admin to reply" /></div>
                </>
              )}

              {user && (
                <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '12px 14px', marginBottom: '16px', fontSize: '13px', color: '#065f46' }}>
                  Submitting as: <strong>{user.name}</strong> ({user.email})
                </div>
              )}

              <div className="form-group"><label>Subject *</label><input value={form.subject} onChange={e => setForm({...form,subject:e.target.value})} placeholder="Brief summary of your complaint" required /></div>
              <div className="form-group">
                <label>Your Complaint *</label>
                <textarea value={form.message} onChange={e => setForm({...form,message:e.target.value})} placeholder="Describe your issue in detail..." style={{ width: '100%', minHeight: '120px', padding: '11px 14px', border: '1.5px solid #e2d9c5', borderRadius: '8px', fontFamily: 'DM Sans, sans-serif', fontSize: '14px', outline: 'none', resize: 'vertical' }} required />
              </div>

              <button type="submit" style={{ width: '100%', padding: '13px', background: '#e94560', color: 'white', border: 'none', borderRadius: '8px', fontFamily: 'DM Sans, sans-serif', fontSize: '15px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }} disabled={loading}>
                {loading ? 'Submitting...' : '📬 Submit Complaint'}
              </button>

              <div style={{ textAlign: 'center', marginTop: '16px', fontSize: '13px', color: '#9ca3af' }}>
                <Link to="/login" style={{ color: '#e94560', textDecoration: 'none' }}>← Back to Login</Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
