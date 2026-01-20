'use client';
import Sidebar from './Sidebar'; // Relative path
import Navbar from './Navbar';   // Relative path

const DashboardLayout = ({ children }) => {
  return (
    // FIXED: bg-slate-200 for the premium light mode
    <div className="flex min-h-screen bg-slate-200 dark:bg-navy-900 text-slate-900 dark:text-white transition-colors duration-300">
      
      {/* The Sidebar Component */}
      <Sidebar />
      
      {/* Main Content Area */}
      {/* md:ml-64 pushes content to the right so it doesn't hide behind the sidebar */}
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;