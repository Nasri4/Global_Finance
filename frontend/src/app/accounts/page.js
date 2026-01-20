'use client';
import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import api from '../../utils/api';
import { Wallet, Plus, User, Loader } from 'lucide-react';

export default function Accounts() {
  const [accounts, setAccounts] = useState([]); 
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ customerId: '', currency: 'USD', label: 'Main' });

  // 1. Fetch Function - Gets ALL accounts and ALL customers
  const loadData = async () => {
    setLoading(true);
    try {
      const custRes = await api.get('/customers');
      setCustomers(custRes.data);

      const accPromises = custRes.data.map(cust => 
        api.get(`/accounts/customer/${cust.CustomerID}`)
          .then(res => res.data.map(acc => ({ ...acc, FullName: cust.FullName })))
      );
      const allAccounts = (await Promise.all(accPromises)).flat();
      setAccounts(allAccounts);
    } catch (err) {
      console.error("Failed to load data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  // 2. Handle Create - Refreshes list after success
  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/accounts', formData);
      setShowModal(false);
      setFormData({ customerId: '', currency: 'USD', label: 'Main' }); // Reset form
      loadData(); // <--- CRITICAL: Refreshes the grid immediately
      alert("Account Created Successfully");
    } catch (err) {
      alert('Failed to create account');
    }
  };

  return (
    <DashboardLayout>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Account Registry</h2>
          <p className="text-sm text-gray-500">Manage customer financial wallets</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-gold-500 hover:bg-gold-600 text-navy-900 font-bold py-2 px-4 rounded-lg flex items-center gap-2 transition-all"
        >
          <Plus size={18} />
          <span>Open Account</span>
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center p-10"><Loader className="animate-spin text-gold-500" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {accounts.map((acc) => (
            <div key={acc.AccountID} className="bg-white dark:bg-navy-800 p-6 rounded-xl border border-gray-100 dark:border-navy-700 shadow-sm relative overflow-hidden group hover:border-gold-500 transition-colors">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Wallet size={64} className="text-gold-500" />
              </div>
              
              {/* Customer Name Tag */}
              <div className="flex items-center gap-2 mb-2 text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider font-bold">
                <User size={12} />
                {acc.FullName}
              </div>

              <h3 className="text-3xl font-bold text-navy-900 dark:text-white mt-1">
                {new Intl.NumberFormat('en-US', { style: 'currency', currency: acc.Currency }).format(acc.Balance)}
              </h3>
              
              <div className="mt-4 pt-4 border-t border-gray-100 dark:border-navy-700 flex justify-between text-sm items-center">
                <span className="bg-navy-50 dark:bg-navy-900 px-2 py-1 rounded text-navy-700 dark:text-gray-300 font-medium">
                  {acc.AccountLabel}
                </span>
                <span className="text-gold-500 font-bold">{acc.Currency}</span>
              </div>
            </div>
          ))}
          
          {accounts.length === 0 && (
            <div className="col-span-3 text-center py-10 bg-white dark:bg-navy-800 rounded-xl border border-dashed border-gray-300 dark:border-navy-700 text-gray-400">
              No accounts found. Click "Open Account" to create one.
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-navy-800 rounded-xl p-6 w-full max-w-md shadow-2xl border border-navy-700 animate-fadeIn">
            <h3 className="text-xl font-bold mb-4 text-navy-900 dark:text-white">Open New Account</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Select Customer</label>
                <select 
                  className="w-full bg-slate-50 dark:bg-navy-900 border border-gray-200 dark:border-navy-700 rounded p-3 text-sm focus:border-gold-500 outline-none text-navy-900 dark:text-white"
                  onChange={e => setFormData({...formData, customerId: e.target.value})}
                  required
                  value={formData.customerId}
                >
                  <option value="">-- Choose Customer --</option>
                  {customers.map(c => <option key={c.CustomerID} value={c.CustomerID}>{c.FullName}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">Currency</label>
                <select 
                  className="w-full bg-slate-50 dark:bg-navy-900 border border-gray-200 dark:border-navy-700 rounded p-3 text-sm focus:border-gold-500 outline-none text-navy-900 dark:text-white"
                  onChange={e => setFormData({...formData, currency: e.target.value})}
                  value={formData.currency}
                >
                  <option value="USD">USD - US Dollar</option>
                  <option value="EUR">EUR - Euro</option>
                  <option value="GBP">GBP - British Pound</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">Account Label</label>
                <select 
                  className="w-full bg-slate-50 dark:bg-navy-900 border border-gray-200 dark:border-navy-700 rounded p-3 text-sm focus:border-gold-500 outline-none text-navy-900 dark:text-white"
                  onChange={e => setFormData({...formData, label: e.target.value})}
                  value={formData.label}
                >
                  <option value="Main">Main</option>
                  <option value="Saving">Saving</option>
                  <option value="Bill">Bill</option>
                </select>
              </div>

              <div className="pt-4 flex gap-3">
                 <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 bg-gray-100 dark:bg-navy-900 text-gray-600 dark:text-gray-300 rounded hover:bg-gray-200 dark:hover:bg-navy-700">
                  Cancel
                </button>
                <button type="submit" className="flex-1 py-3 bg-gold-500 text-navy-900 font-bold rounded hover:bg-gold-600 shadow-lg shadow-gold-500/20">
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}