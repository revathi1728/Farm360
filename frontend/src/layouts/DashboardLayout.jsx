import React, { useState, useContext, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import API from '../services/api';
import {
  LayoutDashboard,
  Users,
  Banknote,
  Truck,
  TrendingUp,
  FileSpreadsheet,
  Settings,
  LogOut,
  Sun,
  Moon,
  Bell,
  Menu,
  X,
  ChevronDown,
  Package
} from 'lucide-react';

const DashboardLayout = ({ children }) => {
  const { user, logout } = useContext(AuthContext);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const notifRef = useRef(null);
  
  const navigate = useNavigate();
  const location = useLocation();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      const res = await API.get('/notifications');
      if (res.data.success) {
        setNotifications(res.data.data);
        setUnreadCount(res.data.unreadCount);
      }
    } catch (err) {
      console.error('Failed to load notifications:', err.message);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // Poll notifications every 60 seconds
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await API.put(`/notifications/${id}/read`);
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await API.put('/notifications/read-all');
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Customers', path: '/customers', icon: Users },
    { name: 'Loans', path: '/loans', icon: Banknote },
    { name: 'Farm Services', path: '/services', icon: Truck },
    { name: 'Crop Trading', path: '/crops', icon: TrendingUp },
    { name: 'Inventory', path: '/inventory', icon: Package },
    { name: 'Reports', path: '/reports', icon: FileSpreadsheet }
  ];

  if (user && user.role === 'admin') {
    navLinks.push({ name: 'Admin Panel', path: '/admin', icon: Settings });
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#f4f9f4] dark:bg-[#050f0c] text-slate-800 dark:text-slate-100 transition-colors duration-200">
      
      {/* MOBILE HEADER */}
      <header className="md:hidden flex items-center justify-between px-6 py-4 bg-white dark:bg-[#0b1c15] border-b border-slate-200 dark:border-emerald-950 z-30 sticky top-0 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-extrabold text-lg">360</div>
          <span className="font-bold tracking-tight text-xl text-emerald-800 dark:text-emerald-400">Farm360</span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 text-slate-600 dark:text-slate-300">
            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      {/* SIDEBAR */}
      <aside className={`fixed inset-y-0 left-0 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 md:static transition-transform duration-300 ease-in-out z-40 w-64 flex flex-col justify-between bg-white dark:bg-[#0b1c15] border-r border-slate-200 dark:border-emerald-950 shadow-lg md:shadow-none`}>
        <div>
          {/* Logo Brand */}
          <div className="hidden md:flex items-center gap-3 px-6 py-6 border-b border-slate-100 dark:border-emerald-950">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-extrabold text-xl shadow-md">360</div>
            <div className="flex flex-col">
              <span className="font-bold tracking-tight text-xl text-slate-800 dark:text-emerald-400">Farm360</span>
              <span className="text-xs text-emerald-600 dark:text-emerald-500 font-medium">Smart Farming Admin</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="mt-6 px-4 space-y-1.5">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3.5 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${
                    isActive
                      ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/10'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#0e271d] hover:text-emerald-600 dark:hover:text-emerald-400'
                  }`}
                >
                  <Icon size={18} />
                  {link.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Footer block */}
        <div className="p-4 border-t border-slate-100 dark:border-emerald-950">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-800 dark:text-emerald-400 font-bold uppercase">
                {user ? user.name[0] : 'U'}
              </div>
              <div className="flex flex-col max-w-[130px]">
                <span className="text-sm font-semibold truncate leading-4">{user?.name}</span>
                <span className="text-xs text-slate-400 dark:text-emerald-500 capitalize">{user?.role}</span>
              </div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg border border-red-200 dark:border-red-950/40 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 text-xs font-semibold transition duration-150"
          >
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* OVERLAY FOR MOBILE SIDEBAR */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-30 md:hidden"
        />
      )}

      {/* MAIN CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* DESKTOP HEADER NAVBAR */}
        <header className="hidden md:flex items-center justify-end px-8 py-4 bg-white dark:bg-[#0b1c15]/60 dark:backdrop-blur-md border-b border-slate-200 dark:border-emerald-950 sticky top-0 z-30">
          <div className="flex items-center gap-6">
            
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-slate-50 dark:bg-[#0e271d] hover:bg-slate-100 dark:hover:bg-emerald-950/50 text-slate-500 dark:text-slate-300 transition-colors"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Notification drop center */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className="p-2 rounded-lg bg-slate-50 dark:bg-[#0e271d] hover:bg-slate-100 dark:hover:bg-emerald-950/50 text-slate-500 dark:text-slate-300 transition-colors relative"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500 border-2 border-white dark:border-[#0b1c15] text-[10px] font-bold text-white flex items-center justify-center animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Dropdown Card */}
              {notifDropdownOpen && (
                <div className="absolute right-0 mt-3 w-80 rounded-xl bg-white dark:bg-[#0b1c15] border border-slate-200 dark:border-emerald-950 shadow-xl overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-slate-100 dark:border-emerald-950/60 bg-slate-50 dark:bg-emerald-950/20 flex justify-between items-center">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400">
                        No recent notification alerts
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div
                          key={notif._id}
                          onClick={() => handleMarkAsRead(notif._id)}
                          className={`p-3.5 border-b border-slate-50 dark:border-emerald-950/35 hover:bg-slate-50 dark:hover:bg-emerald-950/10 cursor-pointer transition flex flex-col gap-1 ${
                            !notif.isRead ? 'bg-emerald-500/5 dark:bg-emerald-500/5 border-l-4 border-l-emerald-500' : ''
                          }`}
                        >
                          <div className="flex justify-between items-start">
                            <span className="text-xs font-semibold truncate pr-2">{notif.title}</span>
                            <span className="text-[9px] text-slate-400 shrink-0">
                              {new Date(notif.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-300">
                            {notif.message}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown (Simple visual detail) */}
            <div className="flex items-center gap-3 pl-4 border-l border-slate-200 dark:border-emerald-950/60">
              <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center text-sm font-bold shadow-sm">
                {user ? user.name[0].toUpperCase() : 'U'}
              </div>
              <span className="text-xs font-semibold max-w-[100px] truncate">{user?.name}</span>
            </div>

          </div>
        </header>

        {/* ROUTE VIEW AREA */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto bg-slate-50/50 dark:bg-[#050f0c]/30">
          {children}
        </main>
      </div>

    </div>
  );
};

export default DashboardLayout;
