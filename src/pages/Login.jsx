import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../css/login.css';

export default function Login() {

  // ─────────────────────────────────────────────
  //  LOGIN STATE
  // ─────────────────────────────────────────────
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  // ─────────────────────────────────────────────
  //  TYPING EFFECT STATE
  // ─────────────────────────────────────────────
const [displayText, setDisplayText] = useState('');
const [index, setIndex] = useState(0);
const [isDeleting, setIsDeleting] = useState(false);
const fullText = 'Welcome to the Ahil Library — A place where knowledge lives and stories never end 📚✨';

useEffect(() => {
  let timeout;

  if (!isDeleting && index < fullText.length) {
    // Typing forward
    timeout = setTimeout(() => {
      setDisplayText(prev => prev + fullText[index]);
      setIndex(prev => prev + 1);
    }, 60);

  } else if (!isDeleting && index === fullText.length) {
    // Pause at end then start deleting
    timeout = setTimeout(() => setIsDeleting(true), 1500);

  } else if (isDeleting && displayText.length > 0) {
    // Deleting
    timeout = setTimeout(() => {
      setDisplayText(prev => prev.slice(0, -1));
    }, 30);

  } else if (isDeleting && displayText.length === 0) {
    // Reset and type again
    setIsDeleting(false);
    setIndex(0);
  }

  return () => clearTimeout(timeout);
}, [index, isDeleting, displayText]);
  // ─────────────────────────────────────────────
  //  HANDLE LOGIN SUBMIT
  // ─────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'librarian') navigate('/librarian');
      else navigate('/user');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  // ─────────────────────────────────────────────
  //  RENDER
  // ─────────────────────────────────────────────
  return (
    <div className="login-wrapper">
      <div className="login-left">
        <div className="login-brand">
          <span className="login-brand-icon">📚</span>
          <h1>Ahil Library</h1>

          {/* ── TYPING EFFECT ── */}
          <p>
            &ldquo;{displayText}
            <span className="typing-cursor" />
            &rdquo;
          </p>

        </div>
        <div className="login-features">
          <div className="login-feature">
            <div className="login-feature-icon">🌱</div>
            <span>"Read. Learn. Grow."</span>
          </div>
          <div className="login-feature">
            <div className="login-feature-icon">🌍</div>
            <span>"Every book holds a new adventure."</span>
          </div>
          <div className="login-feature">
            <div className="login-feature-icon">💡</div>
            <span>"Knowledge starts with a single page."</span>
          </div>
          <div className="login-feature">
            <div className="login-feature-icon">🚪</div>
            <span>"Step into a world of books."</span>
          </div>
        </div>
      </div>

      <div className="login-right">
        <div className="login-form-container">
          <h2>Welcome back</h2>
          <p className="subtitle">Sign in to access your library portal</p>

          {error && <div className="login-error">⚠️ {error}</div>}

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@library.com"
                required
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
            </div>
            <button type="submit" className="login-submit-btn" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In →'}
            </button>
          </form>

          <p className="login-footer-text">
            New here? <Link to="/register">Create an account 👤</Link>
          </p>
          <p className="login-footer-text" style={{ marginTop: '8px' }}>
            Have a complaint? <Link to="/complaint">Complaint Box 📬</Link>
          </p>
        </div>
      </div>
    </div>
  );
}