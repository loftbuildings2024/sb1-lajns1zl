import React, { useState } from 'react';
import { User, UserPermissions as UserPermissionsType } from '../../types';
import { 
  LayoutDashboard, 
  FolderOpen, 
  Package, 
  Users, 
  UserCheck, 
  Truck, 
  FileText, 
  DollarSign, 
  BarChart3,
  Shield
} from 'lucide-react';

interface UserPermissionsProps {
  user: User;
  onSubmit: (permissions: UserPermissionsType) => void;
  onCancel: () => void;
}

const UserPermissions: React.FC<UserPermissionsProps> = ({ user, onSubmit, onCancel }) => {
  const [permissions, setPermissions] = useState<UserPermissionsType>(user.permissions);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(permissions);
  };

  const togglePermission = (screen: keyof UserPermissionsType) => {
    setPermissions({
      ...permissions,
      [screen]: !permissions[screen]
    });
  };

  const permissionScreens = [
    { key: 'dashboard' as keyof UserPermissionsType, name: 'Dashboard', icon: LayoutDashboard, description: 'View main dashboard and analytics' },
    { key: 'projects' as keyof UserPermissionsType, name: 'Projects', icon: FolderOpen, description: 'Manage projects and client relationships' },
    { key: 'materials' as keyof UserPermissionsType, name: 'Materials', icon: Package, description: 'Manage materials, services, and suppliers' },
    { key: 'contractors' as keyof UserPermissionsType, name: 'Contractors', icon: Users, description: 'Manage contractor relationships' },
    { key: 'employees' as keyof UserPermissionsType, name: 'Employees', icon: UserCheck, description: 'Manage employee records and payroll' },
    { key: 'assets' as keyof UserPermissionsType, name: 'Assets', icon: Truck, description: 'Manage company assets and equipment' },
    { key: 'contracts' as keyof UserPermissionsType, name: 'Contracts', icon: FileText, description: 'Manage contracts and agreements' },
    { key: 'financials' as keyof UserPermissionsType, name: 'Financials', icon: DollarSign, description: 'Access financial records and accounting' },
    { key: 'reports' as keyof UserPermissionsType, name: 'Reports', icon: BarChart3, description: 'Generate and view reports' },
    { key: 'users' as keyof UserPermissionsType, name: 'User Management', icon: Shield, description: 'Manage users and permissions' }
  ];

  const enabledCount = Object.values(permissions).filter(Boolean).length;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* User Info */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <div className="flex items-center space-x-3">
          <div className="h-12 w-12 rounded-full bg-blue-500 flex items-center justify-center">
            <span className="text-white font-medium">
              {user.fullName.split(' ').map(n => n[0]).join('')}
            </span>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{user.fullName}</h3>
            <p className="text-gray-600">@{user.username} • {user.role}</p>
            <p className="text-sm text-gray-500">{enabledCount}/10 screens enabled</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex space-x-2">
        <button
          type="button"
          onClick={() => setPermissions({
            dashboard: true,
            projects: true,
            materials: true,
            contractors: true,
            employees: true,
            assets: true,
            contracts: true,
            financials: true,
            reports: true,
            users: true
          })}
          className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
        >
          Enable All
        </button>
        <button
          type="button"
          onClick={() => setPermissions({
            dashboard: false,
            projects: false,
            materials: false,
            contractors: false,
            employees: false,
            assets: false,
            contracts: false,
            financials: false,
            reports: false,
            users: false
          })}
          className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
        >
          Disable All
        </button>
      </div>

      {/* Permissions Grid */}
      <div className="space-y-3">
        <h4 className="font-medium text-gray-900">Screen Access Permissions</h4>
        <div className="grid grid-cols-1 gap-3">
          {permissionScreens.map((screen) => {
            const Icon = screen.icon;
            const isEnabled = permissions[screen.key];
            
            return (
              <div
                key={screen.key}
                className={`border rounded-lg p-4 transition-colors cursor-pointer ${
                  isEnabled 
                    ? 'border-green-300 bg-green-50' 
                    : 'border-gray-200 bg-white hover:bg-gray-50'
                }`}
                onClick={() => togglePermission(screen.key)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Icon className={`h-5 w-5 ${isEnabled ? 'text-green-600' : 'text-gray-400'}`} />
                    <div>
                      <h5 className={`font-medium ${isEnabled ? 'text-green-900' : 'text-gray-900'}`}>
                        {screen.name}
                      </h5>
                      <p className={`text-sm ${isEnabled ? 'text-green-700' : 'text-gray-500'}`}>
                        {screen.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePermission(screen.key);
                      }}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        isEnabled ? 'bg-green-600' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          isEnabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Summary */}
      <div className="bg-blue-50 p-4 rounded-lg">
        <h4 className="font-medium text-blue-900 mb-2">Permission Summary</h4>
        <p className="text-sm text-blue-800">
          This user will have access to <strong>{enabledCount} out of {permissionScreens.length}</strong> screens.
          {enabledCount === 0 && (
            <span className="text-red-600 font-medium"> Warning: User will have no access to any screens.</span>
          )}
        </p>
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
        >
          Update Permissions
        </button>
      </div>
    </form>
  );
};

export default UserPermissions;