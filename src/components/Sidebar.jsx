import { useState } from 'react';
import { FiGrid, FiDatabase, FiCheckCircle, FiGitBranch, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { SiLineageos } from "react-icons/si";
import { useLocation, useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';
import smallLogo from '../assets/head-logo.png';

// Navigation Items
const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: <FiGrid size={22} />, path: '/dashboard' },
  { id: 'register', label: 'Register Dataset', icon: <FiDatabase size={22} />, path: '/register' },
  { id: 'registerLineage', label: 'Register Lineage', icon: <SiLineageos size={22} />, path: '/map-lineages' },
  { id: 'lineage', label: 'Data Lineage', icon: <FiGitBranch size={22} />, path: '/lineage' },
  { id: 'quality', label: 'Data Quality', icon: <FiCheckCircle size={22} />, path: '/quality' }
];

function Sidebar({ isOpen, onClose }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <>
      {/* Mobile Backdrop */}
      <div
        className={`fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      <aside 
        className={`fixed lg:static inset-y-0 left-0 z-50 bg-[#0f172a] transition-all duration-300 
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        ${isCollapsed ? 'lg:w-24' : 'lg:w-72'} w-72 flex flex-col shadow-2xl`}
      >

        {/* Desktop Collapse Arrow */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden lg:flex absolute -right-3 top-12 w-7 h-7 bg-blue-600 rounded-full items-center justify-center text-white shadow-xl z-50 border-2 border-white hover:bg-blue-700 transition-all cursor-pointer"
        >
          {isCollapsed ? <FiChevronRight size={16} /> : <FiChevronLeft size={16} />}
        </button>

        {/* Logo Section */}
        <div className={`pt-5 pb-6 flex items-center transition-all duration-300 ${isCollapsed ? 'justify-center' : 'px-8'}`}>
          {isCollapsed ? (
            <img src={smallLogo} alt="DV" className='h-12 w-12 object-contain' />
          ) : (
            <img
              src={logo}
              alt="DataVista"
              className="h-20 w-auto object-contain transition-all duration-300"
            />
          )}
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 space-y-3 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => {
            // Updated Logic: Check if current path starts with the item path
            // This ensures /quality/4 correctly highlights the "Data Quality" tab
            const isActive = location.pathname.startsWith(item.path);

            return (
              <button
                key={item.id}
                title={isCollapsed ? item.label : ''} // Tooltip for collapsed mode
                onClick={() => { 
                  navigate(item.path); 
                  if (window.innerWidth < 1024) onClose(); 
                }}
                className={`flex items-center gap-4 w-full p-4 rounded-xl transition-all relative group cursor-pointer
                  ${isActive 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' 
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                  }
                  ${isCollapsed ? 'justify-center' : 'justify-start'}`}
              >
                <span className="shrink-0">{item.icon}</span>
                
                {!isCollapsed && (
                  <span className="font-bold text-[15px] tracking-wide whitespace-nowrap">
                    {item.label}
                  </span>
                )}

                {/* Optional indicator line for active state */}
                {isActive && !isCollapsed && (
                  <div className="absolute right-0 w-1.5 h-6 bg-white rounded-l-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Section (Optional: User Info or Logout) */}
        {!isCollapsed && (
          <div className="p-6 border-t border-slate-800/50">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              DataVista v1.0
            </p>
          </div>
        )}
      </aside>
    </>
  );
}

export default Sidebar;