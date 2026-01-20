'use client';

import { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import api from '../../utils/api';
import {
  ArrowRightLeft,
  ArrowDown,
  ArrowUp,
  ShoppingBag,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react';

export default function Transactions() {
  const [loading, setLoading] = useState(true);
  const [accounts, setAccounts] = useState([]);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [type, setType] = useState('Deposit'); // Deposit | Withdraw | Transfer | Purchase

  const [formData, setFormData] = useState({
    accountId: '',       // for Deposit/Withdraw/Purchase
    fromAccountId: '',   // for Transfer
    toAccountId: '',     // for Transfer
    amount: '',
    description: '',
    vendorName: '',      // for Purchase
  });

  // Load accounts (flattened across customers)
  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const custRes = await api.get('/customers');

        if (Array.isArray(custRes.data) && custRes.data.length > 0) {
          let allAccounts = [];

          for (const cust of custRes.data) {
            const accRes = await api.get(`/accounts/customer/${cust.CustomerID}`);
            const tagged = (accRes.data || []).map((a) => ({
              ...a,
              CustomerName: cust.FullName,
            }));
            allAccounts = [...allAccounts, ...tagged];
          }

          setAccounts(allAccounts);
        } else {
          setAccounts([]);
        }
      } catch (err) {
        console.error('Error loading accounts:', err);
        setError('Failed to load accounts. Check /api/customers and /api/accounts routes.');
      } finally {
        setLoading(false);
      }
    };

    fetchAccounts();
  }, []);

  // When changing type, clear messages and reset irrelevant fields
  useEffect(() => {
    setSuccess('');
    setError('');

    setFormData((prev) => ({
      ...prev,
      vendorName: type === 'Purchase' ? prev.vendorName : '',
      // reset account fields to avoid sending wrong payload
      accountId: type === 'Transfer' ? '' : prev.accountId,
      fromAccountId: type === 'Transfer' ? prev.fromAccountId : '',
      toAccountId: type === 'Transfer' ? prev.toAccountId : '',
    }));
  }, [type]);

  const fromAccount = useMemo(() => {
    if (!formData.fromAccountId) return null;
    return accounts.find((a) => String(a.AccountID) === String(formData.fromAccountId)) || null;
  }, [accounts, formData.fromAccountId]);

  const toAccount = useMemo(() => {
    if (!formData.toAccountId) return null;
    return accounts.find((a) => String(a.AccountID) === String(formData.toAccountId)) || null;
  }, [accounts, formData.toAccountId]);

  const selectedAccount = useMemo(() => {
    if (!formData.accountId) return null;
    return accounts.find((a) => String(a.AccountID) === String(formData.accountId)) || null;
  }, [accounts, formData.accountId]);

  const accountLabel = (acc) =>
    `${acc.CustomerName} - ${acc.AccountLabel} (${acc.Currency}) | Bal: ${acc.Balance}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess('');
    setError('');

    const amountNumber = Number(formData.amount);

    if (!Number.isFinite(amountNumber) || amountNumber <= 0) {
      setError('Amount must be a valid number greater than 0.');
      return;
    }

    try {
      // ✅ Transfer payload
      if (type === 'Transfer') {
        if (!formData.fromAccountId || !formData.toAccountId) {
          setError('Please select both From Account and To Account.');
          return;
        }

        if (String(formData.fromAccountId) === String(formData.toAccountId)) {
          setError('From and To accounts cannot be the same.');
          return;
        }

        // Optional UX guard: prevent overdraft before hitting server
        if (fromAccount && Number(fromAccount.Balance) < amountNumber) {
          setError('Insufficient funds in From Account.');
          return;
        }

        // Optional UX guard: require same currency for transfer
        if (fromAccount && toAccount && fromAccount.Currency !== toAccount.Currency) {
          setError('Currency mismatch. Transfer must be between accounts with same currency.');
          return;
        }

          await api.post('/transactions', {
              type: 'Transfer',
              fromAccountId: Number(formData.fromAccountId),
              toAccountId: Number(formData.toAccountId),
              amount: Number(formData.amount),
              description: formData.description,
            });


        setSuccess('Transfer processed successfully.');
        setFormData({
          accountId: '',
          fromAccountId: '',
          toAccountId: '',
          amount: '',
          description: '',
          vendorName: '',
        });
        return;
      }

      // ✅ Deposit / Withdraw / Purchase payload
      if (!formData.accountId) {
        setError('Please select an account.');
        return;
      }

      // Optional UX guard for outflow
      if (selectedAccount && ['Withdraw', 'Purchase'].includes(type)) {
        if (Number(selectedAccount.Balance) < amountNumber) {
          setError('Insufficient funds.');
          return;
        }
      }

      await api.post('/transactions', {
        type,
        accountId: Number(formData.accountId),
        amount: amountNumber,
        description: formData.description,
        vendorName: type === 'Purchase' ? formData.vendorName : null,
      });

      setSuccess(`${type} processed successfully.`);
      setFormData({
        accountId: '',
        fromAccountId: '',
        toAccountId: '',
        amount: '',
        description: '',
        vendorName: '',
      });
    } catch (err) {
      console.error('Transaction submit error:', err);
      setError(err?.response?.data?.message || err?.response?.data?.error || 'Transaction Failed');
    }
  };

  const TypeButton = ({ label, value, icon: Icon, colorClass }) => (
    <button
      type="button"
      onClick={() => setType(value)}
      className={`flex-1 py-4 rounded-xl border flex flex-col items-center gap-2 transition-all duration-200
        ${
          type === value
            ? `${colorClass} text-white border-transparent shadow-lg transform scale-105`
            : 'bg-white dark:bg-navy-800 border-gray-200 dark:border-navy-700 text-gray-500 hover:bg-gray-50 dark:hover:bg-navy-700'
        }`}
    >
      <Icon size={24} />
      <span className="font-bold text-sm">{label}</span>
    </button>
  );

  if (loading) {
    return (
      <DashboardLayout>
        <div className="p-10 text-center">Loading Financial Data...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold text-navy-900 dark:text-white mb-6">
          Process Transaction
        </h2>

        {/* Transaction Type Selector */}
        <div className="flex gap-4 mb-8">
          <TypeButton label="Deposit" value="Deposit" icon={ArrowDown} colorClass="bg-green-600" />
          <TypeButton label="Withdraw" value="Withdraw" icon={ArrowUp} colorClass="bg-red-600" />
          <TypeButton label="Transfer" value="Transfer" icon={ArrowRightLeft} colorClass="bg-blue-600" />
          <TypeButton label="Purchase" value="Purchase" icon={ShoppingBag} colorClass="bg-gold-500" />
        </div>

        <div className="bg-white dark:bg-navy-800 rounded-2xl shadow-xl border border-gray-100 dark:border-navy-700 p-8">
          {type === 'Transfer' && (
            <div className="mb-6 p-4 bg-blue-500/10 border border-blue-500 text-blue-600 dark:text-blue-300 rounded-lg flex items-start gap-2">
              <AlertTriangle size={20} className="mt-0.5" />
              <div className="text-sm leading-relaxed">
                
                Select a <b>From</b> account and a <b>To</b> account. This will subtract from FromAccount and add to ToAccount.
              </div>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-green-500/10 border border-green-500 text-green-500 rounded-lg flex items-center gap-2">
              <CheckCircle size={20} /> {success}
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500 text-red-500 rounded-lg">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Account Selectors */}
            {type === 'Transfer' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">From Account</label>
                  <select
                    required
                    className="w-full bg-slate-50 dark:bg-navy-900 border border-gray-200 dark:border-navy-700 rounded-lg p-4 text-navy-900 dark:text-white focus:border-gold-500 outline-none transition-colors"
                    value={formData.fromAccountId}
                    onChange={(e) => setFormData({ ...formData, fromAccountId: e.target.value })}
                  >
                    <option value="">-- Choose From Account --</option>
                    {accounts.map((acc) => (
                      <option key={acc.AccountID} value={acc.AccountID}>
                        {accountLabel(acc)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">To Account</label>
                  <select
                    required
                    className="w-full bg-slate-50 dark:bg-navy-900 border border-gray-200 dark:border-navy-700 rounded-lg p-4 text-navy-900 dark:text-white focus:border-gold-500 outline-none transition-colors"
                    value={formData.toAccountId}
                    onChange={(e) => setFormData({ ...formData, toAccountId: e.target.value })}
                  >
                    <option value="">-- Choose To Account --</option>
                    {accounts.map((acc) => (
                      <option
                        key={acc.AccountID}
                        value={acc.AccountID}
                        disabled={String(acc.AccountID) === String(formData.fromAccountId)}
                      >
                        {accountLabel(acc)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Select Account</label>
                <select
                  required
                  className="w-full bg-slate-50 dark:bg-navy-900 border border-gray-200 dark:border-navy-700 rounded-lg p-4 text-navy-900 dark:text-white focus:border-gold-500 outline-none transition-colors"
                  value={formData.accountId}
                  onChange={(e) => setFormData({ ...formData, accountId: e.target.value })}
                >
                  <option value="">-- Choose Account --</option>
                  {accounts.map((acc) => (
                    <option key={acc.AccountID} value={acc.AccountID}>
                      {accountLabel(acc)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Amount & Description */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Amount</label>
                <div className="relative">
                  <span className="absolute left-4 top-4 text-gray-500">$</span>
                  <input
                    type="number"
                    step="0.01"
                    required
                    className="w-full bg-slate-50 dark:bg-navy-900 border border-gray-200 dark:border-navy-700 rounded-lg p-4 pl-8 text-navy-900 dark:text-white focus:border-gold-500 outline-none font-mono text-lg"
                    placeholder="0.00"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Description / Memo</label>
                <input
                  type="text"
                  required
                  className="w-full bg-slate-50 dark:bg-navy-900 border border-gray-200 dark:border-navy-700 rounded-lg p-4 text-navy-900 dark:text-white focus:border-gold-500 outline-none"
                  placeholder="e.g. Salary, Rent, Transfer to savings"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
            </div>

            {/* Vendor (Purchase only) */}
            {type === 'Purchase' && (
              <div className="animate-fadeIn">
                <label className="block text-sm font-medium text-gold-500 mb-2">Vendor Name</label>
                <input
                  type="text"
                  required
                  className="w-full bg-slate-50 dark:bg-navy-900 border border-gold-500/50 rounded-lg p-4 text-navy-900 dark:text-white focus:border-gold-500 outline-none"
                  placeholder="e.g. Apple Store, Amazon"
                  value={formData.vendorName}
                  onChange={(e) => setFormData({ ...formData, vendorName: e.target.value })}
                />
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              className={`w-full py-4 rounded-lg font-bold text-lg text-white shadow-lg transition-all hover:scale-[1.01]
                ${
                  type === 'Deposit'
                    ? 'bg-green-600 hover:bg-green-700'
                    : type === 'Withdraw'
                    ? 'bg-red-600 hover:bg-red-700'
                    : type === 'Purchase'
                    ? 'bg-gold-500 hover:bg-gold-600 text-navy-900'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
            >
              Confirm {type}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
