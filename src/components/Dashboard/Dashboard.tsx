import React from 'react';
import StatsCard from './StatsCard';
import RecentActivity from './RecentActivity';
import ProjectProgress from './ProjectProgress';
import { 
  FolderOpen, 
  Users, 
  DollarSign, 
  Package, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { mockProjects, mockContractors, mockMaterials, mockFinancialRecords } from '../../data/mockData';

interface DashboardProps {
  onNavigate?: (tab: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const activeProjects = mockProjects.filter(p => p.status === 'active').length;
  const totalRevenue = mockFinancialRecords
    .filter(r => r.type === 'income')
    .reduce((sum, r) => sum + r.amount, 0);
  const totalExpenses = mockFinancialRecords
    .filter(r => r.type === 'expense')
    .reduce((sum, r) => sum + r.amount, 0);
  const netProfit = totalRevenue - totalExpenses;

  return (
    <div className="p-6 space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Active Projects"
          value={activeProjects}
          change="+12% from last month"
          changeType="increase"
          icon={FolderOpen}
          color="bg-blue-500"
        />
        <StatsCard
          title="Total Contractors"
          value={mockContractors.length}
          change="+5% from last month"
          changeType="increase"
          icon={Users}
          color="bg-green-500"
        />
        <StatsCard
          title="Net Profit"
          value={`$${netProfit.toLocaleString()}`}
          change="+8% from last month"
          changeType="increase"
          icon={TrendingUp}
          color="bg-purple-500"
        />
        <StatsCard
          title="Material Items"
          value={mockMaterials.length}
          change="-2% from last month"
          changeType="decrease"
          icon={Package}
          color="bg-orange-500"
        />
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Total Revenue</p>
              <p className="text-2xl font-bold text-green-600">${totalRevenue.toLocaleString()}</p>
            </div>
            <DollarSign className="h-8 w-8 text-green-500" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Total Expenses</p>
              <p className="text-2xl font-bold text-red-600">${totalExpenses.toLocaleString()}</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-red-500" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Completed Projects</p>
              <p className="text-2xl font-bold text-blue-600">
                {mockProjects.filter(p => p.status === 'completed').length}
              </p>
            </div>
            <CheckCircle className="h-8 w-8 text-blue-500" />
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentActivity onNavigate={onNavigate} />
        <ProjectProgress onNavigate={onNavigate} />
      </div>

      {/* Quick Actions */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <button 
            onClick={() => onNavigate?.('projects')}
            className="flex flex-col items-center justify-center space-y-2 bg-gradient-to-br from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 text-blue-700 p-4 rounded-lg transition-all duration-300 transform hover:scale-105"
          >
            <FolderOpen className="h-5 w-5" />
            <span className="text-sm font-medium">مشروع جديد</span>
            <span className="text-xs text-blue-600">توليد تلقائي للمراحل والمهام</span>
            <span className="text-xs text-blue-500">+ تدفقات نقدية فورية</span>
          </button>
          <button 
            onClick={() => onNavigate?.('contractors')}
            className="flex flex-col items-center justify-center space-y-2 bg-green-50 hover:bg-green-100 text-green-700 p-4 rounded-lg transition-colors"
          >
            <Users className="h-5 w-5" />
            <span className="text-sm font-medium">Add Contractor</span>
            <span className="text-xs text-green-600">Manage workforce</span>
          </button>
          <button 
            onClick={() => onNavigate?.('materials')}
            className="flex flex-col items-center justify-center space-y-2 bg-purple-50 hover:bg-purple-100 text-purple-700 p-4 rounded-lg transition-colors"
          >
            <Package className="h-5 w-5" />
            <span className="text-sm font-medium">Order Materials</span>
            <span className="text-xs text-purple-600">Track inventory</span>
          </button>
          <button 
            onClick={() => onNavigate?.('projects')}
            className="flex flex-col items-center justify-center space-y-2 bg-orange-50 hover:bg-orange-100 text-orange-700 p-4 rounded-lg transition-colors"
          >
            <Clock className="h-5 w-5" />
            <span className="text-sm font-medium">View Cash Flow</span>
            <span className="text-xs text-orange-600">Real-time analysis</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;