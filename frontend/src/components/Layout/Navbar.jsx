'use client';
// FIX: Use relative path (../../) instead of @
import { useTheme } from '../../context/ThemeContext'; 
import { Sun, Moon, Bell } from 'lucide-react';



const Navbar = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="h-16 bg-white/80 backdrop-blur-md dark:bg-navy-900/80 border-b border-slate-300 dark:border-navy-800 flex items-center justify-between px-6 sticky top-0 z-40 transition-colors shadow-sm">
      <div className="md:hidden">
        {/* Mobile Menu Trigger could go here */}
        <span className="text-gold-500 font-bold">AURUM</span>
      </div>
      
      <div className="ml-auto flex items-center gap-4">
        <button className="p-2 text-gray-500 dark:text-gray-400 hover:text-gold-500 transition-colors">
          <Bell size={20} />
        </button>

        <button 
          onClick={toggleTheme}
          className="p-2 rounded-full bg-gray-100 dark:bg-navy-800 text-gray-600 dark:text-gold-500 hover:bg-gold-500/10 transition-all"
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <div className="h-8 w-8 rounded-full bg-gold-500 flex items-center justify-center text-navy-900 font-bold">
          A
        </div>
      </div>
    </header>
  );
};

export default Navbar;