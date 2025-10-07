import React, { useState } from 'react';
import { Employee, EmployeeMovement } from '../../types';
import { mockProjects } from '../../data/mockData';
import FormField from '../Common/FormField';
import { Calendar, DollarSign, Clock, User } from 'lucide-react';

interface EmployeeMovementFormProps {
  employee: Employee;
  movementType: 'commencement' | 'leave';
  onSubmit: (movement: Omit<EmployeeMovement, 'id'>) => void;
  onCancel: () => void;
}

const EmployeeMovementForm: React.FC<EmployeeMovementFormProps> = ({ 
  employee, 
  movementType, 
  onSubmit, 
  onCancel 
}) => {
  const [formData, setFormData] = useState({
    employeeId: employee.id,
    movementType,
    startDate: '',
    endDate: '',
    projectId: '',
    projectName: '',
    leaveDays: 0,
    leaveType: 'annual',
    notes: '',
    salaryAtTime: employee.monthlySalary
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Calculate leave value if it's a leave movement
    let leaveValue = 0;
    if (movementType === 'leave' && formData.leaveDays > 0) {
      const dailySalary = employee.monthlySalary / 30;
      leaveValue = dailySalary * formData.leaveDays;
    }

    // Get project name
    const project = mockProjects.find(p => p.id === formData.projectId);
    const projectName = project ? project.name : '';

    onSubmit({
      ...formData,
      projectName,
      leaveValue
    });
  };

  const projectOptions = mockProjects
    .filter(p => p.id !== 'maintenance')
    .map(project => ({
      value: project.id,
      label: project.name
    }));

  const leaveTypeOptions = [
    { value: 'annual', label: 'Annual Leave' },
    { value: 'sick', label: 'Sick Leave' },
    { value: 'emergency', label: 'Emergency Leave' },
    { value: 'maternity', label: 'Maternity Leave' },
    { value: 'unpaid', label: 'Unpaid Leave' }
  ];

  const calculateLeaveValue = () => {
    if (formData.leaveDays > 0) {
      const dailySalary = employee.monthlySalary / 30;
      return dailySalary * formData.leaveDays;
    }
    return 0;
  };

  const calculateNewLeaveBalance = () => {
    if (movementType === 'leave') {
      return employee.leaveBalance - formData.leaveDays;
    }
    return employee.leaveBalance;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Employee Information */}
      <div className="bg-blue-50 p-4 rounded-lg">
        <h4 className="font-medium text-blue-900 mb-2">Employee Information</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-blue-700 font-medium">Name:</span>
            <span className="ml-2 text-blue-900">{employee.name}</span>
          </div>
          <div>
            <span className="text-blue-700 font-medium">Position:</span>
            <span className="ml-2 text-blue-900">{employee.position}</span>
          </div>
          <div>
            <span className="text-blue-700 font-medium">Monthly Salary:</span>
            <span className="ml-2 text-blue-900">${employee.monthlySalary.toLocaleString()}</span>
          </div>
          <div>
            <span className="text-blue-700 font-medium">Current Leave Balance:</span>
            <span className="ml-2 text-blue-900">{employee.leaveBalance} days</span>
          </div>
        </div>
      </div>

      {movementType === 'commencement' ? (
        // Work Commencement Form
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">Work Commencement Details</h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Start Date"
              type="date"
              value={formData.startDate}
              onChange={(value) => setFormData({ ...formData, startDate: value as string })}
              required
            />
            <FormField
              label="Project Assignment"
              type="select"
              value={formData.projectId}
              onChange={(value) => setFormData({ ...formData, projectId: value as string })}
              options={projectOptions}
              required
            />
          </div>

          <FormField
            label="Notes"
            type="textarea"
            value={formData.notes}
            onChange={(value) => setFormData({ ...formData, notes: value as string })}
            placeholder="Additional notes about work commencement..."
          />
        </div>
      ) : (
        // Leave Request Form
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">Leave Request Details</h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Leave Start Date"
              type="date"
              value={formData.startDate}
              onChange={(value) => setFormData({ ...formData, startDate: value as string })}
              required
            />
            <FormField
              label="Leave End Date"
              type="date"
              value={formData.endDate}
              onChange={(value) => {
                const endDate = value as string;
                setFormData({ ...formData, endDate });
                
                // Calculate leave days
                if (formData.startDate && endDate) {
                  const start = new Date(formData.startDate);
                  const end = new Date(endDate);
                  const diffTime = Math.abs(end.getTime() - start.getTime());
                  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
                  setFormData(prev => ({ ...prev, endDate, leaveDays: diffDays }));
                }
              }}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Leave Type"
              type="select"
              value={formData.leaveType}
              onChange={(value) => setFormData({ ...formData, leaveType: value as string })}
              options={leaveTypeOptions}
              required
            />
            <FormField
              label="Number of Days"
              type="number"
              value={formData.leaveDays}
              onChange={(value) => setFormData({ ...formData, leaveDays: value as number })}
              min={1}
              required
            />
          </div>

          <FormField
            label="Reason/Notes"
            type="textarea"
            value={formData.notes}
            onChange={(value) => setFormData({ ...formData, notes: value as string })}
            placeholder="Reason for leave and additional notes..."
            required
          />

          {/* Leave Calculation Summary */}
          <div className="bg-green-50 p-4 rounded-lg">
            <h4 className="font-medium text-green-900 mb-2">Leave Calculation</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-green-700 font-medium">Daily Salary:</span>
                <span className="ml-2 font-bold text-green-900">
                  ${(employee.monthlySalary / 30).toFixed(2)}
                </span>
              </div>
              <div>
                <span className="text-green-700 font-medium">Leave Value:</span>
                <span className="ml-2 font-bold text-green-900">
                  ${calculateLeaveValue().toFixed(2)}
                </span>
              </div>
              <div>
                <span className="text-green-700 font-medium">New Leave Balance:</span>
                <span className={`ml-2 font-bold ${calculateNewLeaveBalance() >= 0 ? 'text-green-900' : 'text-red-900'}`}>
                  {calculateNewLeaveBalance()} days
                </span>
              </div>
            </div>
            {calculateNewLeaveBalance() < 0 && (
              <p className="text-sm text-red-700 mt-2">
                ⚠️ Warning: This leave request exceeds the available balance. 
                {Math.abs(calculateNewLeaveBalance())} days will be deducted from future entitlements.
              </p>
            )}
          </div>
        </div>
      )}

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
          {movementType === 'commencement' ? 'Record Commencement' : 'Submit Leave Request'}
        </button>
      </div>
    </form>
  );
};

export default EmployeeMovementForm;