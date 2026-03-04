import { FiSearch, FiLogOut } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

function ReportHeader({ searchValue, onSearchChange, searchPlaceholder, hideSearch }) {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    return (
        <header
            className={`flex items-center w-full gap-4 px-6 py-4 bg-white ${hideSearch ? 'justify-end' : 'justify-between'}`}
            style={{ borderBottom: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}
        >
            {/* Search */}
            {!hideSearch && (
                <div className="flex items-center w-full max-w-md border border-slate-200 rounded-xl px-4 py-2.5 gap-3 bg-slate-50">
                    <FiSearch size={16} className="text-slate-400 flex-shrink-0" />
                    <input
                        type="text"
                        value={searchValue || ''}
                        onChange={onSearchChange}
                        placeholder={searchPlaceholder || 'Search reports...'}
                        className="w-full text-sm text-slate-700 bg-transparent outline-none placeholder:text-slate-400"
                    />
                </div>
            )}

            {/* Right side */}
            <div className="flex items-center gap-4 flex-shrink-0">
                {/* Role pill */}
                <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold">
                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                    Data Analyst
                </div>

                {/* Logout */}
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white transition-all text-sm font-semibold shadow-sm"
                >
                    <FiLogOut size={15} />
                    <span className="hidden sm:inline">Logout</span>
                </button>
            </div>
        </header>
    );
}

export default ReportHeader;
