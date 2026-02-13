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
    <header className="flex w-full justify-between gap-6 py-4 px-6 bg-background">
      {/* Search Bar Section */}
      <div className="flex w-full border-input rounded-md relative max-w-2xl">
        <FiSearch
          className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground opacity-50"
          size={20}
        />
        <input
          ref={inputRef}
          type="text"
          placeholder="Search datasets, domains, or classifications..."
          className="search-input w-full pl-12 pr-10 py-2 outline-none bg-transparent"

          value={searchQuery || ""}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={handleInputFocus}

        />

        {/* --- OPTIONAL: CLEAR BUTTON --- */}
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <FiX size={16} />
          </button>
        )}
      </div>

      {/* User Actions Section */}
      <div className="flex items-center gap-4 min-w-max">
        <span className="text-sm font-medium text-foreground">
          {user ? `${user.name} (${user.role || 'User'})` : 'Enzo Ferrari (Data Steward)'}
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
