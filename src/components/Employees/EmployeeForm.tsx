import React, { useState } from 'react';
import { Employee } from '../../types';
import { mockProjects } from '../../data/mockData';
import FormField from '../Common/FormField';

interface EmployeeFormProps {
  employee?: Employee;
  onSubmit: (employee: Omit<Employee, 'id' | 'employeeNumber' | 'accountId' | 'leaveRecords'>) => void;
  onCancel: () => void;
}

const EmployeeForm: React.FC<EmployeeFormProps> = ({ employee, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: employee?.name || '',
    position: employee?.position || '',
    email: employee?.email || '',
    phone: employee?.phone || '',
    joinDate: employee?.joinDate || '',
    departureDate: employee?.departureDate || '',
    monthlySalary: employee?.monthlySalary || 0,
    currentProject: employee?.currentProject || '',
    leaveBalance: employee?.leaveBalance || 0
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const positionOptions = [
    { value: 'Project Manager', label: 'Project Manager' },
    { value: 'Site Engineer', label: 'Site Engineer' },
    { value: 'Safety Inspector', label: 'Safety Inspector' },
    { value: 'Foreman', label: 'Foreman' },
    { value: 'Architect', label: 'Architect' },
    { value: 'Accountant', label: 'Accountant' },
    { value: 'Administrative Assistant', label: 'Administrative Assistant' },
    { value: 'Quality Control', label: 'Quality Control' }
  ];

  const projectOptions = mockProjects.map(project => ({
    value: project.id,
    label: project.name
  }));

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Full Name"
          value={formData.name}
          onChange={(value) => setFormData({ ...formData, name: value as string })}
          required
        />
        <FormField
          label="Position"
          type="select"
          value={formData.position}
          onChange={(value) => setFormData({ ...formData, position: value as string })}
          options={positionOptions}
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Email"
          type="email"
          value={formData.email}
          onChange={(value) => setFormData({ ...formData, email: value as string })}
        />
        <FormField
          label="Phone"
          value={formData.phone}
          onChange={(value) => setFormData({ ...formData, phone: value as string })}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Join Date"
          type="date"
          value={formData.joinDate}
          onChange={(value) => setFormData({ ...formData, joinDate: value as string })}
          required
        />
        <FormField
          label="Departure Date"
          type="date"
          value={formData.departureDate}
          onChange={(value) => setFormData({ ...formData, departureDate: value as string })}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Monthly Salary ($)"
          type="number"
          value={formData.monthlySalary}
          onChange={(value) => setFormData({ ...formData, monthlySalary: value as number })}
          required
        />
        <FormField
          label="Leave Balance (Days)"
          type="number"
          value={formData.leaveBalance}
          onChange={(value) => setFormData({ ...formData, leaveBalance: value as number })}
        />
      </div>

      <FormField
        label="Current Project"
        type="select"
        value={formData.currentProject}
        onChange={(value) => setFormData({ ...formData, currentProject: value as string })}
        options={projectOptions}
      />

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
          {employee ? 'Update Employee' : 'Add Employee'}
        </button>
      </div>
    </form>
  );
};

export default EmployeeForm;