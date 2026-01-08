import { FiGrid, FiDatabase, FiGitBranch, FiCheckCircle } from 'react-icons/fi';
import logo from '../assets/logo.png';

const navItems = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: <FiGrid size={20} />,
    active: true,
  },
  {
    id: 'register',
    label: 'Register Dataset',
    icon: <FiDatabase size={20} />,
  },
  {
    id: 'lineage',
    label: 'Data Lineage',
    icon: <FiGitBranch size={20} />,
  },
  {
    id: 'quality',
    label: 'Data Quality',
    icon: <FiCheckCircle size={20} />,
  },
];

function Sidebar({ isOpen = true, onClose }) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="sidebar-overlay"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      
      <aside className={`sidebar ${isOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        {/* Logo Section */}
        <div className="sidebar-logo">
          <img src={logo} alt="DataVista" className="h-14 w-auto" />
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <ul className="space-y-3">
            {navItems.map((item) => (
              <li key={item.id}>
                <button
                  className={`sidebar-nav-item w-full ${
                    item.active ? 'active' : ''
                  }`}
                  title={item.label}
                >
                  {item.icon}
                  <span className="sidebar-label">{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;
