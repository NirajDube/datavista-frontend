import { FiSearch, FiX } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect, useRef } from 'react';

function Header({ searchQuery, setSearchQuery }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const inputRef = useRef(null);

  useEffect(() => {
    // Auto-focus the search input when the header mounts
    if (location.pathname === '/dashboard' && inputRef.current) {
      inputRef.current.focus();
    } 
  }, []);


  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleInputFocus = () => {
    navigate('/dashboard');
  };

  return (
    <header className="flex w-full justify-between gap-6 py-4 px-6 bg-background bg-[#f8fafc] border-b border-slate-100 shadow-sm">
      {/* Search Bar Section */}
      <div className="flex w-full border-input rounded-md relative max-w-2xl">

      </div>

      {/* User Actions Section */}
      <div className="flex items-center gap-4 min-w-max">
        <span className="text-sm font-medium text-foreground">
          {user ? `${user.name} (${user.role})` : 'Guest'}
        </span>

        <button
          className="logout-btn cursor-pointer transition-colors bg-red-500 text-white px-4 py-1.5 rounded-lg hover:bg-red-600 font-semibold text-sm"
          onClick={handleLogout}
          title="Sign out of Datavista"
        >
          Logout
        </button>
      </div>
    </header>
  );
}

export default Header;