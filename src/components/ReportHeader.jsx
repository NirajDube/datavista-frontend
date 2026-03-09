import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useRef } from 'react';

function Header() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const inputRef = useRef(null);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <header className="flex w-full justify-between gap-6 py-4 px-6 bg-background">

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