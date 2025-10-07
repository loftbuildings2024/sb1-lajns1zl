import React from 'react';
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  DollarSign, 
  FolderOpen, 
  UserCheck, 
  Truck, 
  FileText, 
  BarChart3,
  Building2,
  Shield
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'projects', label: 'Projects', icon: FolderOpen },
    { id: 'materials', label: 'Materials', icon: Package },
    { id: 'contractors', label: 'Contractors', icon: Users },
    { id: 'employees', label: 'Employees', icon: UserCheck },
    { id: 'assets', label: 'Assets', icon: Truck },
    { id: 'contracts', label: 'Contracts', icon: FileText },
    { id: 'financials', label: 'Financials', icon: DollarSign },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'users', label: 'Users', icon: Shield },
  ];

  return (
    <div className="bg-slate-900 text-white w-64 min-h-screen flex flex-col">
      <div className="p-6 border-b border-slate-700">
        <div className="flex items-center space-x-3">
          <Building2 className="h-8 w-8 text-blue-400" />
          <div>
            <h1 className="text-xl font-bold">ContractPro</h1>
            <p className="text-slate-400 text-sm">Management System</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.id}>
                <button
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    activeTab === item.id
                      ? 'bg-blue-600 text-white shadow-lg'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white hover:shadow-md'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      
      <div className="p-4 border-t border-slate-700">
        <div className="text-center text-slate-400 text-sm">
          <p>© 2024 ContractPro</p>
          <p>Version 1.0</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;