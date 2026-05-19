import React from 'react';
import { useLocation } from 'react-router-dom';
import { LogOut, User, MapPin, Calendar } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  // Parse current route for beautiful heading
  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Dashboard Overview';
    if (path === '/pos') return 'POS Cash Desk';
    if (path === '/products') return 'Clothing Inventory';
    if (path === '/inventory') return 'Stock Movement Logs';
    if (path === '/customers') return 'Customer Registry';
    if (path === '/reports') return 'Sales Reports & Analytics';
    if (path === '/settings') return 'Shop Settings';
    if (path === '/users') return 'Employee Registry';
    return 'Management Console';
  };

  const getTodayDate = () => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <header class="h-16 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 z-10 transition-colors duration-200">
      {/* Title & Location breadcrumbs */}
      <div>
        <h2 class="text-lg font-bold text-slate-800 dark:text-white leading-none">
          {getPageTitle()}
        </h2>
        <div class="flex items-center space-x-1.5 mt-1 text-slate-400 dark:text-slate-500">
          <MapPin className="w-3.5 h-3.5 text-brand-500" />
          <span class="text-[11px] font-medium tracking-wide">
            Manana, Kalawana, Ratnapura Branch
          </span>
        </div>
      </div>

      {/* Date, Profile & Logout Controls */}
      <div class="flex items-center space-x-6">
        {/* Date Display */}
        <div class="hidden lg:flex items-center space-x-2 text-slate-500 dark:text-slate-400 text-sm">
          <Calendar className="w-4 h-4 text-slate-400" />
          <span class="font-medium">{getTodayDate()}</span>
        </div>

        <div class="h-8 w-px bg-slate-200 dark:bg-slate-800 hidden lg:block"></div>

        {/* User Card */}
        <div class="flex items-center space-x-3">
          {/* Avatar Icon */}
          <div class="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800">
            <User className="w-4 h-4" />
          </div>

          <div class="text-left hidden sm:block">
            <h4 class="text-sm font-semibold text-slate-800 dark:text-white leading-none">
              {user?.name || 'User Profile'}
            </h4>
            <span class={`
              inline-block text-[9px] font-bold px-1.5 py-0.5 rounded-full mt-1 uppercase tracking-wider leading-none
              ${user?.role === 'admin'
                ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' 
                : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
              }
            `}>
              {user?.role || 'Staff'}
            </span>
          </div>
        </div>

        <div class="h-8 w-px bg-slate-200 dark:bg-slate-800"></div>

        {/* Logout Button */}
        <button
          onClick={logout}
          class="flex items-center space-x-2 px-3 py-2 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 border border-transparent hover:border-rose-100 dark:hover:border-rose-900/30 transition-all duration-200"
          title="Sign out of system"
        >
          <LogOut className="w-4 h-4" />
          <span class="text-sm font-medium hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
