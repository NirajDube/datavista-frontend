import { useState } from 'react';
import { FiFileText, FiList, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { useLocation, useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';
import smallLogo from '../assets/head-logo.png';

const navItems = [
    { id: 'reports', label: 'Compliance Reports', icon: <FiFileText size={22} />, path: '/reports' },
    // { id: 'audit', label: 'Audit Logs', icon: <FiList size={22} />, path: '/audit-logs' },
];

function ReportSidebar({ isOpen, onClose }) {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();

    const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

    return (
        <>
            {/* Mobile Backdrop */}
            <div
                className={`fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
            />

            <aside className={`fixed lg:static inset-y-0 left-0 z-50 bg-[#0f172a] transition-all duration-300
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        ${isCollapsed ? 'lg:w-24' : 'lg:w-72'} w-72 flex flex-col shadow-2xl`}>

                {/* Collapse button */}
                <button
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    className="hidden lg:flex absolute -right-3 top-12 w-7 h-7 bg-blue-600 rounded-full items-center justify-center text-white shadow-xl z-50 border-2 border-white hover:bg-blue-700 transition-all cursor-pointer"
                >
                    {isCollapsed ? <FiChevronRight size={16} /> : <FiChevronLeft size={16} />}
                </button>

                {/* Logo */}
                <div className={`pt-5 pb-6 flex items-center transition-all duration-300 ${isCollapsed ? 'justify-center' : 'px-8'}`}>
                    {isCollapsed
                        ? <img src={smallLogo} alt="DataVista" className="h-12 w-12" />
                        : <img src={logo} alt="DataVista" className="h-20 w-auto object-contain" />
                    }
                </div>

                {/* Section label */}
                {!isCollapsed && (
                    <div className="px-6 pb-3">
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.15em]">Reporting</p>
                    </div>
                )}

                {/* Nav */}
                <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
                    {navItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => { navigate(item.path); if (window.innerWidth < 1024) onClose(); }}
                            className={`flex items-center gap-4 w-full p-4 rounded-xl transition-all cursor-pointer
                ${isActive(item.path)
                                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20'
                                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'}
                ${isCollapsed ? 'justify-center' : 'justify-start'}`}
                        >
                            <span className="shrink-0">{item.icon}</span>
                            {!isCollapsed && <span className="font-bold text-[15px] tracking-wide whitespace-nowrap">{item.label}</span>}
                        </button>
                    ))}
                </nav>
            </aside>
        </>
    );
}

export default ReportSidebar;



