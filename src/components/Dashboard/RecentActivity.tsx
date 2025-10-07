import React from 'react';
import { Clock, DollarSign, Package, Users } from 'lucide-react';

interface RecentActivityProps {
  onNavigate?: (tab: string) => void;
}

const RecentActivity: React.FC<RecentActivityProps> = ({ onNavigate }) => {
  const activities = [
    {
      id: 1,
      type: 'payment',
      title: 'Payment received from Metropolitan Corp',
      amount: '$255,000',
      time: '2 hours ago',
      icon: DollarSign,
      color: 'text-green-600'
    },
    {
      id: 2,
      type: 'material',
      title: 'Steel beams delivered to Downtown Office Complex',
      amount: '200 pieces',
      time: '4 hours ago',
      icon: Package,
      color: 'text-blue-600'
    },
    {
      id: 3,
      type: 'contractor',
      title: 'Elite Construction Co assigned to new project',
      amount: '',
      time: '6 hours ago',
      icon: Users,
      color: 'text-purple-600'
    },
    {
      id: 4,
      type: 'expense',
      title: 'Payment made to MetalWorks Inc',
      amount: '$125,000',
      time: '1 day ago',
      icon: DollarSign,
      color: 'text-red-600'
    }
  ];

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
        <button
          onClick={() => onNavigate?.('financials')}
          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          View All →
        </button>
      </div>
      <div className="space-y-4">
        {activities.map((activity) => {
          const Icon = activity.icon;
          return (
            <div 
              key={activity.id} 
              className="flex items-start space-x-3 cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors"
              onClick={() => onNavigate?.('financials')}
            >
              <div className={`p-2 rounded-lg bg-gray-50`}>
                <Icon className={`h-4 w-4 ${activity.color}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-xs text-gray-500 flex items-center">
                    <Clock className="h-3 w-3 mr-1" />
                    {activity.time}
                  </p>
                  {activity.amount && (
                    <p className={`text-sm font-medium ${activity.color}`}>
                      {activity.amount}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RecentActivity;