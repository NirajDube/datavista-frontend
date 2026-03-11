import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight, FiUser, FiPhone, FiBriefcase, FiChevronDown } from 'react-icons/fi';
import logo from '../assets/logo.png';
import toast, { Toaster } from 'react-hot-toast';
import apiClient from '../api/Client';

const RegisterPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const countryData = [
    { code: '+91', flag: '🇮🇳', label: 'IN' },
    { code: '+1', flag: '🇺🇸', label: 'US' },
    { code: '+44', flag: '🇬🇧', label: 'UK' },
    { code: '+61', flag: '🇦🇺', label: 'AU' },
    { code: '+971', flag: '🇦🇪', label: 'AE' },
    { code: '+65', flag: '🇸🇬', label: 'SG' }
  ];

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    username: '',
    countryCode: '+91',
    phoneNumber: '',
    email: '',
    organization: '',
    password: ''
  });

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'phoneNumber') {
      const onlyNums = value.replace(/[^0-9]/g, '');
      if (onlyNums.length <= 10) {
        setFormData({ ...formData, [name]: onlyNums });
      }
      return;
    }
    if (name === 'password') {
      setPasswordRequirements(validatePassword(value));
    }
    setFormData({ ...formData, [name]: value });
  };

  const validatePassword = (pass) => {
    return {
      length: pass.length >= 12,
      uppercase: /[A-Z]/.test(pass),
      lowercase: /[a-z]/.test(pass),
      number: /[0-9]/.test(pass),
      special: /[@$!%*?&]/.test(pass),
    };
  };

  const [passwordRequirements, setPasswordRequirements] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false,
  });

  // Calculate strength percentage for the bar
  const strengthScore = Object.values(passwordRequirements).filter(Boolean).length;
  const strengthColor = strengthScore <= 2 ? 'bg-red-500' : strengthScore <= 4 ? 'bg-yellow-500' : 'bg-emerald-500';

  const currentCountry = countryData.find(c => c.code === formData.countryCode);

  // send api request to backend api to create a new user with the formData, then navigate to login page on success
  const handleSubmit = async (e) => {
    e.preventDefault();

    const requiredFields = [
      { key: 'firstName', label: 'First name' },
      { key: 'lastName', label: 'Last name' },
      { key: 'username', label: 'Username' },
      { key: 'phoneNumber', label: 'Phone number' },
      { key: 'countryCode', label: 'Country code' },
      { key: 'email', label: 'Email' },
      { key: 'organization', label: 'Organization' },
      { key: 'password', label: 'Password' }
    ];

    const missing = requiredFields.filter(f => {
      const val = formData[f.key];
      return val === undefined || val === null || String(val).trim() === '';
    }).map(f => f.label);

    if (missing.length > 0) {
      toast.error(`Please fill required fields: ${missing.join(', ')}`);
      return;
    }

    if ((formData.phoneNumber || '').length !== 10) {
      toast.error('Phone number must be 10 digits');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('Please enter a valid email address');
      return;
    }

    // Optional: enforce password requirements (at least 12 chars)
    if ((formData.password || '').length < 12) {
      toast.error('Password must be at least 12 characters');
      return;
    }

    const payload = {
      ...formData,
      role: 'DATA_STEWARD'
    };

    try {
      const response = await apiClient.post('auth/register', payload);
      if (response.status === 201 || response.status === 200) {
        toast.success('Registration successful',
          {
            duration: 3000,
            style: {
              borderRadius: '10px',
              background: '#00a65a',
              color: '#fff',
              fontWeight: 'bold',
              fontFamily: 'Inter, system-ui, sans-serif',
            }
          }
        );
        navigate('/');
      } else {
        toast.error('Registration failed',
          {
            duration: 3000,
            style: {
              borderRadius: '10px',
              background: '#dc2626',
              color: '#fff',
              fontWeight: 'bold',
              fontFamily: 'Inter, system-ui, sans-serif',
            }
          }
        );
      }
    } catch (error) {
      console.log(payload);
      console.error('Registration error:', error);
      const msg = error?.response?.data?.message || 'Registration error';
      toast.error(msg);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#f1f5f9] font-inter flex items-center justify-center p-4 md:p-8 relative">
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none hidden sm:block"
        style={{ backgroundImage: `linear-gradient(#1e293b 1px, transparent 1px), linear-gradient(90deg, #1e293b 1px, transparent 1px)`, backgroundSize: '40px 40px' }}>
      </div>

      <div className="w-full max-w-[540px] z-10">
        <div className="text-center mb-6">
          <img src={logo} alt="Datavista" className="h-20 mx-auto mb-4 object-contain" />
          <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">Steward Registration</h2>
        </div>

        <div className="bg-white border border-slate-100 rounded-[32px] shadow-2xl overflow-hidden">
          <form autoComplete='off' className="p-6 md:p-8 space-y-5" onSubmit={(e) => e.preventDefault()}>
            <div style={{
              position: 'absolute',
              top: '-1000px',
              left: '-1000px',
              width: '1px',
              height: '1px',
              overflow: 'hidden'
            }}>
              <input type="password" name="password" tabIndex="-1" />
            </div>

            {/* Row 1: First & Last Name */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">First Name <span className="text-red-500 ml-1">*</span></label>
                <div className="relative">
                  <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                  <input
                    type="text" name="firstName" required placeholder="John"
                    className="w-full h-12 pl-12 bg-slate-50/50 border border-slate-200 rounded-xl outline-none focus:border-[#00a65a] text-sm"
                    value={formData.firstName} onChange={handleChange}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Last Name <span className="text-red-500 ml-1">*</span></label>
                <div className="relative">
                  <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                  <input
                    type="text" name="lastName" required placeholder="Doe"
                    className="w-full h-12 pl-12 bg-slate-50/50 border border-slate-200 rounded-xl outline-none focus:border-[#00a65a] text-sm"
                    value={formData.lastName} onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* Row 2: Username (Now Full Width) */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Username <span className="text-red-500 ml-1">*</span></label>
              <div className="relative">
                <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                <input
                  type="text"
                  name="username"
                  required
                  placeholder="johndoe99"
                  className="w-full h-12 pl-12 bg-slate-50/50 border border-slate-200 rounded-xl outline-none focus:border-[#00a65a] text-sm"
                  value={formData.username}
                  onChange={handleChange}
                  readOnly
                  onFocus={(e) => e.target.removeAttribute('readonly')}
                  onBlur={(e) => e.target.setAttribute('readonly', 'true')}
                />
              </div>
            </div>

            {/* Row 3: Phone Number (Now Full Width on a New Line) */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Phone Number <span className="text-red-500 ml-1">*</span></label>
              <div className="flex gap-2">
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="h-12 px-3 bg-slate-50/50 border border-slate-200 rounded-xl flex items-center gap-2 text-sm font-bold text-slate-700 min-w-[95px] justify-between"
                  >
                    <span className="flex items-center gap-1.5">
                      <span className="text-base">{currentCountry?.flag}</span>
                      {formData.countryCode}
                    </span>
                    <FiChevronDown size={14} className="text-slate-400" />
                  </button>

                  {isDropdownOpen && (
                    <div className="absolute top-13 left-0 w-32 bg-white border border-slate-200 rounded-xl shadow-lg z-50 py-1 overflow-hidden">
                      {countryData.map((item) => (
                        <button
                          key={item.code} type="button"
                          onClick={() => { setFormData({ ...formData, countryCode: item.code }); setIsDropdownOpen(false); }}
                          className="w-full px-3 py-2.5 text-left flex items-center gap-2 hover:bg-slate-50 text-sm font-bold border-b border-slate-50 last:border-0 text-slate-600"
                        >
                          <span className="text-base">{item.flag}</span>
                          {item.code}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="relative flex-1">
                  <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                  <input
                    type="tel" name="phoneNumber" required placeholder="10-digit number"
                    className="w-full h-12 pl-12 bg-slate-50/50 border border-slate-200 rounded-xl outline-none focus:border-[#00a65a] text-sm"
                    value={formData.phoneNumber} onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* Row 4: Email */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Work Email <span className="text-red-500 ml-1">*</span></label>
              <div className="relative">
                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                <input
                  type="email" name="email" required placeholder="name@company.com"
                  className="w-full h-12 pl-12 bg-slate-50/50 border border-slate-200 rounded-xl outline-none focus:border-[#00a65a] text-sm"
                  value={formData.email} onChange={handleChange}
                />
              </div>
            </div>

            {/* Row 5: Organization */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Organization <span className="text-red-500 ml-1">*</span></label>
              <div className="relative">
                <FiBriefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                <input
                  type="text" name="organization" required placeholder="Company Name"
                  className="w-full h-12 pl-12 bg-slate-50/50 border border-slate-200 rounded-xl outline-none focus:border-[#00a65a] text-sm"
                  value={formData.organization} onChange={handleChange}
                />
              </div>
            </div>

            {/* Row 6: Password */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Password <span className="text-red-500 ml-1">*</span></label>
              <div className="relative">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                <input
                  type={showPassword ? "text" : "password"} name="password" required placeholder="••••••••"
                  className="w-full h-12 pl-12 pr-12 bg-slate-50/50 border border-slate-200 rounded-xl outline-none focus:border-[#00a65a] text-sm"
                  value={formData.password} onChange={handleChange}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300">
                  {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </button>
                {/* Password Strength Meter & Checklist */}

              </div>
              <div className="mt-3 space-y-3 px-1">
                {/* The Progress Bar */}
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${strengthColor}`}
                    style={{ width: `${(strengthScore / 5) * 100}%` }}
                  />
                </div>

                {/* The Requirements Checklist */}
                <div className="grid grid-cols-2 gap-2">
                  <RequirementItem met={passwordRequirements.length} text="12+ Characters" />
                  <RequirementItem met={passwordRequirements.uppercase} text="Upper Case" />
                  <RequirementItem met={passwordRequirements.lowercase} text="Lower Case" />
                  <RequirementItem met={passwordRequirements.number} text="One Number" />
                  <RequirementItem met={passwordRequirements.special} text="Special Char (@$!%*?&)" />
                </div>
              </div>

            </div>

            <button
              onClick={handleSubmit}
              type="submit"
              className="w-full cursor-pointer bg-[#00a65a] hover:bg-emerald-600 text-white py-4 mt-2 rounded-xl font-bold text-sm shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              Complete Registration <FiArrowRight />
            </button>

            <div className="text-center mt-6 pt-4 border-t border-slate-100">
              <p className="text-sm text-slate-500 font-medium">
                Already have an account?{' '}
                <button type="button" onClick={() => navigate('/')} className="text-[#00a65a] hover:text-emerald-700 font-bold cursor-pointer hover:underline transition-all">
                  Log in
                </button>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const RequirementItem = ({ met, text }) => (
  <div className="flex items-center gap-2">
    <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center border ${met ? 'bg-emerald-500 border-emerald-500' : 'border-slate-300'}`}>
      {met && <svg size={10} className="text-white w-2 h-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path d="M5 13l4 4L19 7" /></svg>}
    </div>
    <span className={`text-[11px] font-semibold ${met ? 'text-slate-700' : 'text-slate-400'}`}>
      {text}
    </span>
  </div>
);

export default RegisterPage;
