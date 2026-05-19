import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Shirt, 
  Boxes, 
  ShoppingCart, 
  Users, 
  BarChart3, 
  Settings, 
  UserCog, 
  Sun, 
  Moon,
  Crown
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useSettings } from '../context/SettingsContext';

const Sidebar = () => {
  const { user } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const { settings } = useSettings();

  const links = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/pos', label: 'POS Billing', icon: ShoppingCart },
    { to: '/products', label: 'Products Catalog', icon: Shirt },
    { to: '/inventory', label: 'Inventory Stock', icon: Boxes },
    { to: '/customers', label: 'Customers', icon: Users },
    { to: '/reports', label: 'Sales Reports', icon: BarChart3 },
  ];

  // Admin exclusive navigation links
  const adminLinks = [
    { to: '/users', label: 'Employee Staff', icon: UserCog },
    { to: '/settings', label: 'Shop Settings', icon: Settings },
  ];

  const renderLink = (item) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        className={({ isActive }) => `
          flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group
          ${isActive 
            ? 'bg-brand-500 text-white shadow-premium shadow-brand-500/20 font-medium' 
            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }
        `}
      >
        <Icon className="w-5 h-5 transition-transform duration-200 group-hover:scale-105" />
        <span class="text-sm">{item.label}</span>
      </NavLink>
    );
  };

  return (
    <aside class="w-64 bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 flex flex-col h-full z-20 transition-colors duration-200">
      {/* Brand Header */}
      <div class="h-16 flex items-center px-6 border-b border-slate-200 dark:border-slate-800">
        <div class="flex items-center space-x-2.5">
          <div class="w-9 h-9 rounded-xl bg-brand-500 flex items-center justify-center text-white shadow-md shadow-brand-500/30">
            <Crown className="w-5 h-5" />
          </div>
          <div>
            <h1 class="text-base font-bold tracking-wide text-slate-800 dark:text-white leading-none">
              {settings.shop_name}
            </h1>
            <span class="text-[10px] font-medium uppercase tracking-widest text-brand-500 leading-none">
              clothing pos
            </span>
          </div>
        </div>
      </div>

      {/* Nav links */}
      <div class="flex-1 overflow-y-auto px-4 py-6 space-y-1">
        {links.map(renderLink)}

        {user?.role === 'admin' && (
          <>
            <div class="pt-6 pb-2 px-4">
              <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Administration
              </span>
            </div>
            {adminLinks.map(renderLink)}
          </>
        )}
      </div>

      {/* Footer controls & dark mode toggle */}
      <div class="p-4 border-t border-slate-200 dark:border-slate-800">
        <button
          onClick={toggleTheme}
          class="flex items-center justify-between w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-all duration-200"
        >
          <div class="flex items-center space-x-2.5">
            {darkMode ? (
              <>
                <Sun class="w-4 h-4 text-brand-500 animate-pulse" />
                <span class="text-sm font-medium">Light Mode</span>
              </>
            ) : (
              <>
                <Moon class="w-4 h-4 text-slate-500" />
                <span class="text-sm font-medium">Dark Mode</span>
              </>
            )}
          </div>
          <div class={`
            w-8 h-4 rounded-full p-0.5 transition-colors duration-200
            ${darkMode ? 'bg-brand-500' : 'bg-slate-300'}
          `}>
            <div class={`
              w-3 h-3 rounded-full bg-white transition-transform duration-200
              ${darkMode ? 'translate-x-4' : 'translate-x-0'}
            `} />
          </div>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
