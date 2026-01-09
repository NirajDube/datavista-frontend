import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Database, Network, ShieldCheck, LogOut, Search, User } from 'lucide-react';

const Layout = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    // Logic for AC4: Clean up state/session
    sessionStorage.clear();
    navigate('/'); 
    console.log("User logged out");
  };

  const menuItems = [
    { icon: <LayoutDashboard size={20} />, label: "Dashboard", path: "/dashboard" },
    { icon: <Database size={20} />, label: "Register Dataset", path: "/register" },
    { icon: <Network size={20} />, label: "Data Lineage", path: "/lineage" },
    { icon: <ShieldCheck size={20} />, label: "Data Quality", path: "/quality" },
  ];

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50">
      {/* SIDEBAR */}
      <aside className="w-72 bg-datavista-navy text-slate-400 flex flex-col shrink-0 shadow-2xl">
        <div className="p-8 flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg text-white shadow-lg shadow-blue-500/20">
            <Database size={24} />
          </div>
          <span className="text-2xl font-black text-white tracking-tighter italic">DATAVISTA</span>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-2">
          {menuItems.map((item) => (
            <Link 
              key={item.path} 
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                location.pathname === item.path 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' 
                : 'hover:bg-slate-800/50 hover:text-white'
              }`}
            >
              <span className={location.pathname === item.path ? 'text-white' : 'group-hover:text-blue-400'}>
                {item.icon}
              </span>
              <span className="font-bold text-sm tracking-wide">{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="p-6 border-t border-slate-800">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors font-bold text-sm"
          >
            <LogOut size={20} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN VIEW */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-10 shrink-0">
          <div className="relative w-96 text-slate-400">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2" size={18} />
            <input 
              type="text" 
              placeholder="Search datasets, rules, or failures..." 
              className="w-full pl-12 pr-4 py-3 bg-slate-100 border-none rounded-2xl focus:ring-2 focus:ring-blue-500/20 text-sm font-medium"
            />
          </div>
          <div className="flex items-center gap-6">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-black text-slate-800">Admin Steward</p>
              <p className="text-[10px] text-blue-600 font-black uppercase tracking-widest">Enterprise Access</p>
            </div>
            <div className="h-12 w-12 bg-gradient-to-tr from-slate-200 to-slate-100 rounded-2xl flex items-center justify-center border-2 border-white shadow-sm">
              <User size={24} className="text-slate-400" />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;