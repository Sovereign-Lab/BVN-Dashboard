import React, { useEffect, useRef, useState } from 'react';
import { Menu, Settings, LogOut, UserCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { theme } from '../../constant/theme';
import { useAuth } from '../../context/AuthContext';

const Header = ({ onMenuToggle, onLogoutStart }) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleLogout = () => {
    if (!window.confirm('Are you sure you want to logout?')) {
      return;
    }

    onLogoutStart();
    logout();

    window.setTimeout(() => {
      navigate('/');
    }, 250);
  };

  return (
    <header className="sticky top-0 z-40 h-20 flex-shrink-0 border-b border-slate-200 bg-white/95 backdrop-blur-sm flex items-center justify-between px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Toggle navigation menu"
          onClick={onMenuToggle}
          className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-600 lg:hidden"
        >
          <Menu size={20} />
        </button>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Liquidcrest</p>
          <h1 className="text-xl font-bold sm:text-2xl" style={{ color: theme.colors.slate[900] }}>Dashboard</h1>
        </div>
      </div>
      
      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          aria-label="Open profile menu"
          onClick={() => setIsProfileOpen((prev) => !prev)}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 transition-colors hover:bg-slate-100"
        >
          <Settings size={18} className="text-slate-600" />
          <span className="text-sm font-semibold text-slate-700">Profile</span>
        </button>

        {isProfileOpen && (
          <div className="absolute right-0 z-50 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
            <div className="border-b border-slate-100 px-2 pb-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100">
                  <UserCircle2 size={22} className="text-slate-600" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {currentUser?.firstName && currentUser?.lastName ? `${currentUser.firstName} ${currentUser.lastName}` : 'Signed in user'}
                  </p>
                  <p className="truncate text-xs text-slate-500">{currentUser?.email || 'No email available'}</p>
                </div>
              </div>
            </div>

            <div className="mt-2 space-y-1">
              <button
                type="button"
                onClick={() => {
                  setIsProfileOpen(false);
                  navigate('/profile');
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
              >
                <UserCircle2 size={16} />
                Profile
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsProfileOpen(false);
                  navigate('/settings');
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
              >
                <Settings size={16} />
                Settings
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-rose-600 transition hover:bg-rose-50"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </div>
        )}
      </div>

    </header>
  );
};

export default Header;
