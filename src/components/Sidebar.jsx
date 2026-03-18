import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const adminNav = [
  { to: '/admin', icon: '🏠', label: 'Dashboard' },
  { to: '/admin/librarians', icon: '👨‍💼', label: 'Librarians' },
  { to: '/admin/users', icon: '👥', label: 'Users' },
  { to: '/admin/books', icon: '📚', label: 'Books & Rows' },
  { to: '/admin/complaints', icon: '📬', label: 'Complaints' },
];

const librarianNav = [
  { to: '/librarian', icon: '🏠', label: 'Dashboard' },
  { to: '/librarian/users', icon: '👥', label: 'User Management' },
  { to: '/librarian/rows', icon: '🗄️', label: 'Book Rows' },
  { to: '/librarian/books', icon: '📚', label: 'Books' },
  { to: '/librarian/issues', icon: '📋', label: 'Issue Approvals' },
  { to: '/librarian/penalties', icon: '💰', label: 'Penalty Requests' },
];

const userNav = [
  { to: '/user', icon: '🏠', label: 'My Dashboard' },
  { to: '/user/books', icon: '🔍', label: 'Browse Books' },
  { to: '/complaint', icon: '📬', label: 'Complaint Box' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = user?.role === 'admin' ? adminNav : user?.role === 'librarian' ? librarianNav : userNav;
  const roleName = user?.role === 'admin' ? 'Admin Portal' : user?.role === 'librarian' ? 'Librarian Portal' : 'Member Portal';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">📚 Ahil Library</div>
        <div className="sidebar-role">{roleName}</div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map(item => (
          <NavLink key={item.to} to={item.to} end={item.to.split('/').length <= 2}>
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-avatar">{user?.name?.[0]?.toUpperCase()}</div>
          <div>
            <div className="user-name">{user?.name}</div>
            <div className="user-email">{user?.userId || user?.email}</div>
          </div>
        </div>
        <button className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center' }} onClick={handleLogout}>
          🚪 Sign Out
        </button>
      </div>
    </aside>
  );
}
