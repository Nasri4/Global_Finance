'use client';
import { useEffect, useState } from 'react';
// Changed to relative paths (../../) to fix the "Module not found" error
import DashboardLayout from '../../components/Layout/DashboardLayout';
import StatCard from '../../components/Dashboard/StatCard';
import Chart from '../../components/Dashboard/Chart';
import api from '../../utils/api'; 
import { DollarSign, Users, Activity, Loader } from 'lucide-react';

// ... keep the rest of the code the same ...

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, chartRes] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/dashboard/chart')
        ]);
        setStats(statsRes.data);
        setChartData(chartRes.data);
      } catch (err) {
        console.error("Failed to fetch dashboard data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="h-full flex items-center justify-center text-gold-500">
          <Loader className="animate-spin" size={48} />
        </div>
      </DashboardLayout>
    );
  }

  // Format Currency
  const fmt = (num) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Executive Overview</h2>
          <p className="text-gray-500 dark:text-gray-400">Real-time financial performance metrics</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard 
            title="Total Liquidity" 
            value={fmt(stats?.liquidity || 0)} 
            icon={DollarSign} 
            trend={12.5} 
          />
          <StatCard 
            title="Total Customers" 
            value={stats?.totalCustomers || 0} 
            icon={Users} 
            trend={3.2} 
          />
          <StatCard 
            title="Daily Volume" 
            value={fmt(stats?.dailyVolume || 0)} 
            icon={Activity} 
            trend={-0.4} 
          />
        </div>

        {/* Charts Section */}
        <div className="bg-white dark:bg-navy-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-navy-700">
          <h3 className="text-lg font-bold mb-6 text-navy-900 dark:text-white">Transaction Volume Trends</h3>
          <Chart data={chartData} />
        </div>
      </div>
    </DashboardLayout>
  );
}