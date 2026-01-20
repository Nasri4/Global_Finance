'use client';
import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import api from '../../utils/api';
import { FileText, Download, User, Calendar, RefreshCcw } from 'lucide-react';

export default function Reports() {
  const [transactions, setTransactions] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  // 1. Load Initial Data
  useEffect(() => {
    const initData = async () => {
      try {
        const [transRes, custRes] = await Promise.all([
          api.get('/transactions'),
          api.get('/customers')
        ]);
        setTransactions(transRes.data);
        setCustomers(custRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    initData();
  }, []);

  // 2. Filter Logic
  const fetchFiltered = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCustomer) params.append('customerId', selectedCustomer);
      if (dateRange.start) params.append('startDate', dateRange.start);
      if (dateRange.end) params.append('endDate', dateRange.end);

      const res = await api.get(`/transactions?${params.toString()}`);
      setTransactions(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiltered();
  }, [selectedCustomer]); 

  // --- NEW: Helper to set Current Date ---
  const setToday = (field) => {
  // 1. Get Local Date (YYYY-MM-DD) correctly based on your timezone
  const today = new Date().toLocaleDateString('en-CA'); 
  
  // 2. Set the state
  setDateRange(prev => ({ ...prev, [field]: today }));
};

  // Format Helpers
  const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString() + ' ' + new Date(dateStr).toLocaleTimeString();
  const formatMoney = (amount) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);

  // Export CSV
  const handleExport = () => {
    const headers = ['ID', 'Customer', 'Type', 'Amount', 'Description', 'Date', 'Account', 'Vendor'];
    const rows = transactions.map(t => [
      t.TransactionID, t.FullName, t.Type, t.Amount, t.Description, t.TransactionDate, t.AccountLabel, t.VendorName || '-'
    ]);
    
    let csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].map(e => e.join(",")).join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", `Aurum_Report.csv`);
    document.body.appendChild(link);
    link.click();
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-navy-900 dark:text-white flex items-center gap-2">
            {selectedCustomer ? (
               <>
                 <User className="text-gold-500" /> 
                 Statement: {customers.find(c => c.CustomerID == selectedCustomer)?.FullName || 'Client'}
               </>
            ) : (
               <>
                 <FileText className="text-gold-500" /> 
                 Global Transaction Ledger
               </>
            )}
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            {selectedCustomer 
              ? "Viewing private transaction history for selected client." 
              : "Viewing all system transactions across all accounts."}
          </p>
        </div>
        
        <button onClick={handleExport} className="bg-navy-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-navy-700 shadow-lg">
          <Download size={18} /> Export CSV
        </button>
      </div>

      {/* FILTER BAR */}
      <div className="bg-white dark:bg-navy-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-navy-700 mb-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        
        {/* Customer Dropdown */}
        <div className="md:col-span-4 w-full">
          <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">Filter by Client</label>
          <div className="relative">
            <User className="absolute left-3 top-3 text-gray-400" size={18} />
            <select 
              className="w-full bg-slate-50 dark:bg-navy-900 border border-gray-200 dark:border-navy-700 rounded-lg py-2.5 pl-10 pr-4 text-sm text-navy-900 dark:text-white focus:border-gold-500 outline-none appearance-none"
              value={selectedCustomer}
              onChange={(e) => setSelectedCustomer(e.target.value)}
            >
              <option value="">-- Show All Transactions --</option>
              {customers.map(c => (
                <option key={c.CustomerID} value={c.CustomerID}>{c.FullName}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Start Date */}
        <div className="md:col-span-3 w-full">
          <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">Start Date</label>
          <div className="relative">
             <Calendar className="absolute left-3 top-3 text-gray-400" size={18} />
             <input 
               type="date" 
               className="w-full bg-slate-50 dark:bg-navy-900 border border-gray-200 dark:border-navy-700 rounded-lg py-2 pl-10 pr-16 text-sm text-navy-900 dark:text-white focus:border-gold-500 outline-none"
               value={dateRange.start}
               onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
             />
             {/* TODAY BUTTON */}
             <button 
               onClick={() => setToday('start')}
               className="absolute right-1 top-1 bottom-1 px-2 text-[10px] font-bold bg-gold-500/10 text-gold-600 dark:text-gold-500 hover:bg-gold-500 hover:text-navy-900 rounded transition-colors"
             >
               TODAY
             </button>
          </div>
        </div>

        {/* End Date */}
        <div className="md:col-span-3 w-full">
          <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">End Date</label>
          <div className="relative">
             <Calendar className="absolute left-3 top-3 text-gray-400" size={18} />
             <input 
               type="date" 
               className="w-full bg-slate-50 dark:bg-navy-900 border border-gray-200 dark:border-navy-700 rounded-lg py-2 pl-10 pr-16 text-sm text-navy-900 dark:text-white focus:border-gold-500 outline-none"
               value={dateRange.end}
               onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
             />
             {/* TODAY BUTTON */}
             <button 
               onClick={() => setToday('end')}
               className="absolute right-1 top-1 bottom-1 px-2 text-[10px] font-bold bg-gold-500/10 text-gold-600 dark:text-gold-500 hover:bg-gold-500 hover:text-navy-900 rounded transition-colors"
             >
               TODAY
             </button>
          </div>
        </div>

        {/* Apply Button */}
        <div className="md:col-span-2 w-full">
           <button onClick={fetchFiltered} className="w-full py-2.5 bg-gold-500 text-navy-900 rounded-lg hover:bg-gold-600 transition-colors font-bold flex items-center justify-center gap-2" title="Apply Filters">
             <RefreshCcw size={18} /> Apply
           </button>
        </div>
      </div>

      {/* DATA TABLE */}
      <div className="bg-white dark:bg-navy-800 rounded-xl shadow-sm border border-gray-100 dark:border-navy-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-navy-50 dark:bg-navy-900 text-gray-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="p-4">Date</th>
                <th className="p-4">Type</th>
                {!selectedCustomer && <th className="p-4">Client</th>}
                <th className="p-4">Description</th>
                <th className="p-4">Account</th>
                <th className="p-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-navy-700 text-navy-900 dark:text-gray-300">
              {loading ? (
                <tr><td colSpan="6" className="p-8 text-center text-gray-400">Filtering Data...</td></tr>
              ) : transactions.length === 0 ? (
                <tr><td colSpan="6" className="p-8 text-center text-gray-400">No records found for these filters.</td></tr>
              ) : (
                transactions.map((t) => (
                <tr key={t.TransactionID} className="hover:bg-gray-50 dark:hover:bg-navy-700/50 transition-colors">
                  <td className="p-4 text-gray-400 font-mono text-xs">{formatDate(t.TransactionDate)}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-md text-xs font-bold border
                      ${t.Type === 'Deposit' ? 'bg-green-500/10 text-green-600 border-green-500/20' : 
                        t.Type === 'Withdraw' ? 'bg-red-500/10 text-red-600 border-red-500/20' :
                        t.Type === 'Purchase' ? 'bg-gold-500/10 text-gold-600 border-gold-500/20' : 'bg-blue-500/10 text-blue-600 border-blue-500/20'}`}>
                      {t.Type.toUpperCase()}
                    </span>
                  </td>
                  {!selectedCustomer && <td className="p-4 font-bold">{t.FullName}</td>}
                  <td className="p-4">
                    <span className="block">{t.Description}</span>
                    {t.VendorName && <span className="text-xs text-gold-600 dark:text-gold-500">Vendor: {t.VendorName}</span>}
                  </td>
                  <td className="p-4 text-xs text-gray-500">{t.AccountLabel} ({t.Currency})</td>
                  <td className={`p-4 text-right font-mono font-bold text-base
                    ${t.Type === 'Deposit' ? 'text-green-600' : 'text-navy-900 dark:text-white'}`}>
                    {t.Type === 'Deposit' ? '+' : '-'}{formatMoney(t.Amount)}
                  </td>
                </tr>
              )))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}