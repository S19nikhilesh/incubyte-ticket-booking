import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Button from './Button';
import Badge from './Badge';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="text-lg font-semibold text-slate-900">Tickety</Link>
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link to="/my-bookings" className="text-sm text-slate-600 hover:text-slate-900">My Bookings</Link>
              {user.role === 'admin' && (
                <Link to="/admin" className="text-sm text-slate-600 hover:text-slate-900">Admin</Link>
              )}
              <span className="text-sm text-slate-700">{user.name}</span>
              <Badge color={user.role === 'admin' ? 'amber' : 'slate'}>{user.role}</Badge>
              <Button variant="secondary" onClick={handleLogout}>Logout</Button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm text-slate-600 hover:text-slate-900">Sign in</Link>
              <Link to="/register"><Button>Register</Button></Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}