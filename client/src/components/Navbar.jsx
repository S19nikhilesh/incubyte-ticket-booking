import { Link, useNavigate, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from './Button';
import Badge from './Badge';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-md text-sm font-medium transition ${
      isActive
        ? 'bg-emerald-50 text-emerald-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <nav className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-emerald-700 tracking-tight">
          Tickety
        </Link>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <NavLink to="/" className={linkClass} end>Events</NavLink>
              <NavLink to="/my-bookings" className={linkClass}>My Bookings</NavLink>
              {user.role === 'admin' && (
                <NavLink to="/admin" className={linkClass}>Admin</NavLink>
              )}
              <div className="h-6 w-px bg-slate-200 mx-2"></div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-700 font-medium">{user.name}</span>
                <Badge color={user.role === 'admin' ? 'amber' : 'slate'}>{user.role}</Badge>
              </div>
              <button
                onClick={handleLogout}
                className="ml-2 px-3 py-1.5 text-sm text-slate-600 border border-slate-300 rounded-md hover:bg-slate-50 hover:text-slate-900 transition"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900">Sign in</Link>
              <Link to="/register"><Button>Register</Button></Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}