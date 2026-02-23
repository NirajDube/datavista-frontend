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

        {/* CLEAR BUTTON */}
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
        {/* Violation Count Badge - Only for Compliance Officers */}
        {/* Violation Count Badge - Only for Compliance Officers */}
        {user?.role === 'compliance_officer' && (
          <div
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '6px 14px', borderRadius: '20px',
              border: '1.5px solid #fca5a5', background: '#fff',
              color: '#dc2626', fontSize: '0.8rem', fontWeight: 600,
              fontFamily: 'Inter, system-ui, sans-serif'
            }}
            title="Active violations"
          >
            <FiAlertCircle size={15} />
            <span>{violationCount} Violation{violationCount > 1 ? 's' : ''}</span>
          </div>
        )}

        {/* Dynamic Name and Role Display */}
        <span className="hidden md:inline-block text-sm font-medium text-foreground">
          {user ? `${user.name} (${user.role === 'compliance_officer' ? 'Compliance Officer' : 'Data Steward'})` : 'Loading...'}
        </span>

        <button
          className="logout-btn cursor-pointer transition-colors bg-red-500 text-white px-4 py-1.5 rounded-lg hover:bg-red-600 font-semibold text-sm"
          onClick={handleLogout}
          title="Sign out of Datavista"
        >
          <span className="hidden sm:inline">Logout</span>
          <span className="sm:hidden">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </span>
        </button>
      </div>
    </header>
  );
}

export default Header;
