import React, { useState } from 'react';
import { User } from '../../types';
import FormField from '../Common/FormField';

interface UserFormProps {
  user?: User;
  onSubmit: (user: Omit<User, 'id' | 'createdDate'>) => void;
  onCancel: () => void;
}

const UserForm: React.FC<UserFormProps> = ({ user, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    username: user?.username || '',
    email: user?.email || '',
    fullName: user?.fullName || '',
    role: user?.role || 'user',
    isActive: user?.isActive ?? true,
    lastLogin: user?.lastLogin || '',
    permissions: user?.permissions || {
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
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const roleOptions = [
    { value: 'user', label: 'User' },
    { value: 'manager', label: 'Manager' },
    { value: 'admin', label: 'Administrator' }
  ];

  const statusOptions = [
    { value: 'true', label: 'Active' },
    { value: 'false', label: 'Inactive' }
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Username"
          value={formData.username}
          onChange={(value) => setFormData({ ...formData, username: value as string })}
          placeholder="Enter username"
          required
        />
        <FormField
          label="Full Name"
          value={formData.fullName}
          onChange={(value) => setFormData({ ...formData, fullName: value as string })}
          placeholder="Enter full name"
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Email"
          type="email"
          value={formData.email}
          onChange={(value) => setFormData({ ...formData, email: value as string })}
          placeholder="Enter email address"
          required
        />
        <FormField
          label="Role"
          type="select"
          value={formData.role}
          onChange={(value) => setFormData({ ...formData, role: value as User['role'] })}
          options={roleOptions}
          required
        />
      </div>

      <FormField
        label="Status"
        type="select"
        value={formData.isActive.toString()}
        onChange={(value) => setFormData({ ...formData, isActive: value === 'true' })}
        options={statusOptions}
        required
      />

      {/* Role-based Permission Presets */}
      <div className="bg-blue-50 p-4 rounded-lg">
        <h4 className="font-medium text-blue-900 mb-2">Role-based Access</h4>
        <div className="text-sm text-blue-800 space-y-1">
          <p><strong>Administrator:</strong> Full access to all screens and features</p>
          <p><strong>Manager:</strong> Access to operational screens (excludes Users and Financials)</p>
          <p><strong>User:</strong> Limited access to basic operational screens</p>
        </div>
        <div className="mt-3 space-x-2">
          <button
            type="button"
            onClick={() => setFormData({
              ...formData,
              permissions: {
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
              }
            })}
            className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
          >
            Admin Access
          </button>
          <button
            type="button"
            onClick={() => setFormData({
              ...formData,
              permissions: {
                dashboard: true,
                projects: true,
                materials: true,
                contractors: true,
                employees: true,
                assets: true,
                contracts: true,
                financials: false,
                reports: true,
                users: false
              }
            })}
            className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
          >
            Manager Access
          </button>
          <button
            type="button"
            onClick={() => setFormData({
              ...formData,
              permissions: {
                dashboard: true,
                projects: true,
                materials: true,
                contractors: false,
                employees: false,
                assets: true,
                contracts: false,
                financials: false,
                reports: false,
                users: false
              }
            })}
            className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
          >
            User Access
          </button>
        </div>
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
          {user ? 'Update User' : 'Create User'}
        </button>
      </div>
    </form>
  );
};

export default UserForm;