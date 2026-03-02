import { useState, useEffect } from 'react';
import { FiSearch, FiAlertCircle } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8081/api/v1';

function ComplianceHeader({ searchValue, onSearchChange, searchPlaceholder, hideSearch }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [violationCount, setViolationCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Only fetch if user is authenticated
    if (user?.token) {
      fetchViolationCount();

      // Listen for custom event when compliance data is updated elsewhere in the app
      const handler = () => fetchViolationCount();
      window.addEventListener('compliance-updated', handler);
      return () => window.removeEventListener('compliance-updated', handler);
    }
  }, [user?.token]);

  const fetchViolationCount = async () => {
    try {
      setIsLoading(true);
      console.log("Fetching violation count from:", `${API_BASE_URL}/compliance-reports`);
      
      // Try multiple endpoint variations
      let response;
      try {
        // Try first endpoint: /compliance-reports
        response = await axios.get(`${API_BASE_URL}/compliance-reports`, {
          headers: {
            'Authorization': `Bearer ${user?.token}`,
          }
        });
      } catch (e1) {
        console.warn("First endpoint failed, trying alternative:", e1.message);
        try {
          // Try second endpoint: /compliance-reports
          response = await axios.get(`${API_BASE_URL}/compliance-reports`, {
            headers: {
              'Authorization': `Bearer ${user?.token}`,
            }
          });
        } catch (e2) {
          console.warn("Second endpoint failed, trying alternative:", e2.message);
          // Try third endpoint without leading slash
          response = await axios.get(`${API_BASE_URL}/compliance/violations`, {
            headers: {
              'Authorization': `Bearer ${user?.token}`,
            }
          });
        }
      }

      const reviews = response.data || [];
      console.log("Compliance reviews:", reviews);

      // Filter for violated or non-compliant status
      const violations = reviews.filter(r => 
        r.policy_status === 'Violated' || 
        r.policy_status === 'VIOLATED' ||
        r.compliance_status === 'NON_COMPLIANT' ||
        r.compliance_status === 'Non-Compliant'
      );

      console.log("Violations count:", violations.length);
      setViolationCount(violations.length);
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching violation count:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      // Set to 0 if error, don't let it be undefined
      setViolationCount(0);
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className={`flex w-full gap-6 py-6 px-6 bg-background ${hideSearch ? 'justify-end' : 'justify-between'}`} style={{ borderBottom: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
      
      {/* Search Bar Section */}
      {!hideSearch && (
        <div className="flex w-full border border-input rounded-md relative">
          <FiSearch
            className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
            size={20}
          />
          <input
            type="text"
            value={searchValue || ''}
            onChange={onSearchChange}
            placeholder={searchPlaceholder || "Search violations..."}
            className="search-input"
          />
        </div>
      )}

      {/* User Actions Section */}
      <div className="flex items-center gap-4 min-w-max">
        
        {/* Permanent Violation Count Badge */}
        <div
          style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '6px 14px', borderRadius: '20px',
            border: '1.5px solid #fca5a5', background: '#fff',
            color: '#dc2626', fontSize: '0.8rem', fontWeight: 600,
            fontFamily: 'Inter, system-ui, sans-serif',
            opacity: isLoading ? 0.6 : 1,
            transition: 'opacity 0.3s'
          }}
          title="Active violations"
        >
          <FiAlertCircle size={15} />
          <span>{violationCount} Violation{violationCount !== 1 ? 's' : ''}</span>
        </div>

        {/* User Info */}
        <span className="hidden md:inline-block text-sm font-medium text-foreground">
          {user?.email ? `${user.email} (Compliance Officer)` : ''}
        </span>

        {/* Logout Button */}
        <button
          className="logout-btn cursor-pointer transition-colors flex items-center gap-2"
          onClick={handleLogout}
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

export default ComplianceHeader;
