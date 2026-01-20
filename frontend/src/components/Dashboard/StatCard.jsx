import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, trend }) => {
  const isPositive = trend >= 0;

  return (
    <div className="bg-white dark:bg-navy-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-navy-700">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">{title}</p>
          <h3 className="text-2xl font-bold mt-2 text-navy-900 dark:text-white">{value}</h3>
        </div>
        <div className="p-3 bg-gold-500/10 rounded-lg text-gold-600 dark:text-gold-500">
          <Icon size={24} />
        </div>
      </div>
      
      {trend !== undefined && (
        <div className={`flex items-center mt-4 text-sm ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
          {isPositive ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
          <span className="ml-1 font-medium">{Math.abs(trend)}% vs last month</span>
        </div>
      )}
    </div>
  );
};

export default StatCard;