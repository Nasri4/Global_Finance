'use client';
import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import api from '../../utils/api';
import { UserPlus, Pencil, Trash2, X, Save, AlertTriangle } from 'lucide-react';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal States
  const [showModal, setShowModal] = useState(false); // For Create/Edit
  const [showDeleteModal, setShowDeleteModal] = useState(false); // For Delete Confirm

  // Edit/Delete Logic States
  const [isEditing, setIsEditing] = useState(false);
  const [targetId, setTargetId] = useState(null); // Used for both Edit and Delete ID

  const [formData, setFormData] = useState({ fullName: '', phone: '', gender: 'Male', address: '' });

  const fetchCustomers = async () => {
    try {
      const res = await api.get('/customers');
      setCustomers(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCustomers(); }, []);

  // --- ACTIONS ---

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await api.put(`/customers/${targetId}`, formData);
      } else {
        await api.post('/customers', formData);
      }
      closeModal();
      fetchCustomers();
    } catch (err) {
      alert('Operation Failed.');
    }
  };

  // Triggered when user clicks the Trash Icon
  const confirmDelete = (id) => {
    setTargetId(id);
    setShowDeleteModal(true);
  };

  // Triggered when user clicks "Yes, Delete" in the modal
  const executeDelete = async () => {
    try {
      await api.delete(`/customers/${targetId}`);
      setCustomers(customers.filter(c => c.CustomerID !== targetId));
      setShowDeleteModal(false);
      setTargetId(null);
    } catch (err) {
      alert("Delete Failed. Only Admins can delete data.");
      setShowDeleteModal(false);
    }
  };

  const openEditModal = (customer) => {
    setFormData({
      fullName: customer.FullName,
      phone: customer.PhoneNumber,
      gender: customer.Gender,
      address: customer.Address
    });
    setTargetId(customer.CustomerID);
    setIsEditing(true);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setIsEditing(false);
    setTargetId(null);
    setFormData({ fullName: '', phone: '', gender: 'Male', address: '' });
  };

  return (
    <DashboardLayout>
      <div className="flex justify-between items-center mb-6">
        <div>
            <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Customer Management</h2>
            <p className="text-gray-500 text-sm">Create, Edit, and Manage Client Profiles</p>
        </div>
        <button 
          onClick={() => { setIsEditing(false); setShowModal(true); }}
          className="bg-gold-500 hover:bg-gold-600 text-navy-900 font-bold py-2 px-4 rounded-lg flex items-center gap-2 transition-all shadow-lg shadow-gold-500/20"
        >
          <UserPlus size={18} />
          <span>New Customer</span>
        </button>
      </div>

      {/* LIST */}
      <div className="bg-white dark:bg-navy-800 rounded-xl shadow-sm border border-gray-100 dark:border-navy-700 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-navy-50 dark:bg-navy-900 text-gray-500 dark:text-gray-400 text-sm uppercase font-bold">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Phone</th>
              <th className="p-4">Gender</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-navy-700 text-navy-900 dark:text-gray-300">
            {customers.map((c) => (
              <tr key={c.CustomerID} className="hover:bg-gray-50 dark:hover:bg-navy-700/50">
                <td className="p-4 font-bold">{c.FullName}</td>
                <td className="p-4">{c.PhoneNumber}</td>
                <td className="p-4">{c.Gender}</td>
                <td className="p-4 text-right flex justify-end gap-3">
                    <button onClick={() => openEditModal(c)} className="text-blue-500 hover:bg-blue-50 p-2 rounded"><Pencil size={18}/></button>
                    {/* Click Trash -> Opens Confirm Modal */}
                    <button onClick={() => confirmDelete(c.CustomerID)} className="text-red-500 hover:bg-red-50 p-2 rounded"><Trash2 size={18}/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* --- CREATE / EDIT MODAL --- */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-navy-800 rounded-xl p-6 w-full max-w-md shadow-2xl border border-navy-700 relative animate-fadeIn">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-white"><X size={20} /></button>
            <h3 className="text-xl font-bold mb-4 text-navy-900 dark:text-white">
                {isEditing ? 'Edit Customer' : 'Add New Customer'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input className="w-full bg-slate-50 dark:bg-navy-900 border border-gray-200 dark:border-navy-700 rounded p-3 text-navy-900 dark:text-white outline-none focus:border-gold-500" value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} placeholder="Full Name" required />
              <input className="w-full bg-slate-50 dark:bg-navy-900 border border-gray-200 dark:border-navy-700 rounded p-3 text-navy-900 dark:text-white outline-none focus:border-gold-500" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="Phone" required />
              <select className="w-full bg-slate-50 dark:bg-navy-900 border border-gray-200 dark:border-navy-700 rounded p-3 text-navy-900 dark:text-white outline-none focus:border-gold-500" value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value})}>
                <option>Male</option><option>Female</option>
              </select>
              <textarea className="w-full bg-slate-50 dark:bg-navy-900 border border-gray-200 dark:border-navy-700 rounded p-3 text-navy-900 dark:text-white outline-none focus:border-gold-500" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} placeholder="Address" />
              <button type="submit" className="w-full py-3 bg-gold-500 text-navy-900 font-bold rounded hover:bg-gold-600">Save</button>
            </form>
          </div>
        </div>
      )}

      {/* --- DELETE CONFIRMATION MODAL --- */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-navy-800 rounded-xl p-6 w-full max-w-sm shadow-2xl border border-red-500/30 animate-fadeIn text-center">
            <div className="mx-auto w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <AlertTriangle className="text-red-600" size={24} />
            </div>
            
            <h3 className="text-xl font-bold text-navy-900 dark:text-white mb-2">Are you sure?</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
              This action will permanently delete this customer along with their **Accounts** and **Transaction History**. This cannot be undone.
            </p>

            <div className="flex gap-3">
              <button 
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 py-3 bg-gray-100 dark:bg-navy-900 text-gray-700 dark:text-gray-300 rounded font-bold hover:bg-gray-200 dark:hover:bg-navy-700"
              >
                Cancel
              </button>
              <button 
                onClick={executeDelete}
                className="flex-1 py-3 bg-red-600 text-white rounded font-bold hover:bg-red-700 shadow-lg shadow-red-600/20"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </DashboardLayout>
  );
}