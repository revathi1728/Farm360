import React, { useContext } from 'react';
import bgImage from '../assets/agriculture_background.png';
import { ThemeContext } from '../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

const AuthLayout = ({ children }) => {
  const { theme, toggleTheme } = useContext(ThemeContext);

  return (
    <div 
      className="min-h-screen w-full flex items-center justify-center relative bg-cover bg-center px-4 overflow-hidden"
      style={{ backgroundImage: `url(${bgImage})` }}
    >
      {/* Background Overlay */}
      <div className="absolute inset-0 bg-emerald-950/40 dark:bg-black/60 backdrop-blur-[2px]" />

      {/* Floating Theme Toggle (top right corner) */}
      <div className="absolute top-6 right-6 z-20">
        <button
          onClick={toggleTheme}
          className="p-3 rounded-full bg-white/20 dark:bg-black/30 text-white border border-white/20 hover:bg-white/30 dark:hover:bg-black/50 backdrop-blur-md transition shadow-md"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>

      {/* Glassmorphism auth card */}
      <div className="w-full max-w-md relative z-10 glass-panel rounded-2xl p-8 shadow-2xl transition duration-300 transform scale-100 hover:scale-[1.01]">
        
        {/* Branding */}
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-extrabold text-2xl shadow-lg mb-3">
            360
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-emerald-800 dark:text-emerald-400 font-sans">
            Farm360 Platform
          </h1>
          <p className="text-xs text-slate-500 dark:text-emerald-500/80 mt-1">
            Smart Agricultural Business Management
          </p>
        </div>

        {/* Dynamic form content */}
        {children}

        {/* Platform Footer */}
        <div className="text-center mt-8 text-[10px] text-slate-400 dark:text-emerald-600">
          Farm360 System v1.0 • Secure JWT Access
        </div>

      </div>
    </div>
  );
};

export default AuthLayout;
