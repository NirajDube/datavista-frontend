import { FiSearch } from 'react-icons/fi';

function Header () {
  return (
    <header className="flex w-full justify-between gap-6 py-4 px-6 bg-background">
      {/* Search */}
      <div className="flex w-full border border-input rounded-md relative">
        <FiSearch
          className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
          size={20}
        />
        <input
          type="text"
          placeholder="Search..."
          className="search-input"
        />
      </div>

      {/* User Info */}
      <div className="flex items-center gap-4">
        <span className="text-sm font-medium text-foreground">
          Name (Role)
        </span>
        <button className="logout-btn">
          Logout
        </button>
      </div>
    </header>
  );
};

export default Header;
