import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../css/register.css';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', address: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await axios.post('/api/auth/register', form);
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-wrapper">
      <div className="register-card">
        <div className="register-card-header">
          <span className="icon">📖</span>
          <h2>Join LibraVault</h2>
          <p>Create your library member account</p>
        </div>
        <div className="register-card-body">
          {success ? (
            <div className="register-success">
              ✅ <strong>Registration submitted!</strong><br />
              Your account is pending approval by a librarian. You'll be assigned a user ID and password soon. Please check back or contact the library.
            </div>
          ) : (
            <>
              {error && <div className="register-error">⚠️ {error}</div>}
              <form className="register-form" onSubmit={handleSubmit}>
                <div className="register-form-row">
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input name="name" value={form.name} onChange={handleChange} placeholder="Your full name" required />
                  </div>
                  <div className="form-group">
                    <label>Phone Number</label>
                    <input name="phone" value={form.phone} onChange={handleChange} placeholder="+91 XXXXX XXXXX" />
                  </div>
                </div>
                <div className="form-group">
                  <label>Email Address *</label>
                  <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required />
                </div>
                <div className="form-group">
                  <label>Password *</label>
                  <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="Choose a strong password" required />
                </div>
                <div className="form-group">
                  <label>Address</label>
                  <textarea name="address" value={form.address} onChange={handleChange} placeholder="Your residential address" />
                </div>
                <button type="submit" className="register-submit-btn" disabled={loading}>
                  {loading ? 'Submitting...' : 'Submit Registration'}
                </button>
              </form>
            </>
          )}
        </div>
        <div className="register-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
