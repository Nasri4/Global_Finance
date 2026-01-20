'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, Wallet, CreditCard, PieChart, LogOut } from 'lucide-react';

const Sidebar = () => {
  const pathname = usePathname();

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { name: 'Customers', icon: Users, path: '/customers' },
    { name: 'Accounts', icon: Wallet, path: '/accounts' },
    { name: 'Transactions', icon: CreditCard, path: '/transactions' },
    { name: 'Reports', icon: PieChart, path: '/reports' },
  ];

  return (
    // FIXED: Added z-50 to ensure it stays on top, and cleaned up background colors
    <aside className="fixed left-0 top-0 h-full w-64 bg-[#050a14] text-white shadow-2xl flex flex-col border-r border-navy-700 z-50 hidden md:flex">
      {/* Logo Area */}
      <div className="h-16 flex items-center justify-center border-b border-navy-700 bg-[#020617]">
        <h1 className="text-2xl font-bold tracking-wider text-gold-500">Nasri-Finance</h1>
      </div>

      {/* Menu */}
      <nav className="flex-1 py-6 px-4 space-y-2">
        {menuItems.map((item) => {
          const isActive = pathname === item.path;
          return (
            <Link key={item.path} href={item.path}>
              <div className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 cursor-pointer group
                ${isActive 
                  ? 'bg-gold-500 text-navy-900 font-bold shadow-lg shadow-gold-500/20' 
                  : 'text-gray-400 hover:bg-navy-800 hover:text-white'
                }`}
              >
                <item.icon size={20} className={isActive ? "text-navy-900" : "group-hover:text-gold-500 transition-colors"} />
                <span className="font-medium">{item.name}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-navy-700 bg-[#020617]">
        <button 
          onClick={() => { document.cookie = 'token=; Max-Age=0'; window.location.href = '/login'; }}
          className="flex items-center gap-2 text-gray-400 hover:text-red-400 transition-colors w-full px-4 py-2 hover:bg-navy-800 rounded-lg"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;