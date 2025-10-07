import React, { useState } from 'react';
import { ProjectTask } from '../../types';
import { mockEmployees } from '../../data/mockData';
import FormField from '../Common/FormField';

interface TaskFormProps {
  task?: ProjectTask;
  phaseId: string;
  onSubmit: (task: Omit<ProjectTask, 'id' | 'phaseId' | 'materials'>) => void;
  onCancel: () => void;
}

const TaskForm: React.FC<TaskFormProps> = ({ task, phaseId, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: task?.name || '',
    description: task?.description || '',
    assignedTo: task?.assignedTo || '',
    assignedToName: task?.assignedToName || '',
    status: task?.status || 'not-started',
    priority: task?.priority || 'medium',
    estimatedStartDate: task?.estimatedStartDate || '',
    estimatedEndDate: task?.estimatedEndDate || '',
    actualStartDate: task?.actualStartDate || '',
    actualEndDate: task?.actualEndDate || '',
    estimatedHours: task?.estimatedHours || 0,
    actualHours: task?.actualHours || 0,
    estimatedCost: task?.estimatedCost || 0,
    actualCost: task?.actualCost || 0,
    progress: task?.progress || 0,
    dependencies: task?.dependencies || [],
    notes: task?.notes || ''
  });

  // Auto-calculate cost based on hours and category
  const calculateTaskCost = (hours: number, category: string) => {
    const rates = {
      'material': 0, // Materials are separate
      'labor': 50, // $50/hour for labor
      'equipment': 75, // $75/hour for equipment
      'overhead': 25 // $25/hour for overhead
    };
    return hours * (rates[category as keyof typeof rates] || 50);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const statusOptions = [
    { value: 'not-started', label: 'Not Started' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'delayed', label: 'Delayed' }
  ];

  const priorityOptions = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
    { value: 'critical', label: 'Critical' }
  ];

  const categoryOptions = [
    { value: 'labor', label: 'عمالة' },
    { value: 'material', label: 'مواد' },
    { value: 'equipment', label: 'معدات' },
    { value: 'overhead', label: 'مصاريف إدارية' }
  ];
  const employeeOptions = mockEmployees.map(employee => ({
    value: employee.id,
    label: `${employee.name} (${employee.position})`
  }));

  const handleEmployeeChange = (employeeId: string) => {
    const employee = mockEmployees.find(emp => emp.id === employeeId);
    setFormData({
      ...formData,
      assignedTo: employeeId,
      assignedToName: employee ? employee.name : ''
    });
  };

  // Auto-calculate duration and cost
  const calculateDuration = (startDate: string, endDate: string) => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays * 8; // Assuming 8 hours per day
    }
    return 0;
  };

  const handleStartDateChange = (date: string) => {
    const hours = calculateDuration(date, formData.estimatedEndDate);
    setFormData({
      ...formData,
      estimatedStartDate: date,
      estimatedHours: hours,
      estimatedCost: calculateTaskCost(hours, formData.category || 'labor')
    });
  };

  const handleEndDateChange = (date: string) => {
    const hours = calculateDuration(formData.estimatedStartDate, date);
    setFormData({
      ...formData,
      estimatedEndDate: date,
      estimatedHours: hours,
      estimatedCost: calculateTaskCost(hours, formData.category || 'labor')
    });
  };

  const handleHoursChange = (hours: number) => {
    setFormData({
      ...formData,
      estimatedHours: hours,
      estimatedCost: calculateTaskCost(hours, formData.category || 'labor')
    });
  };

  const handleCategoryChange = (category: string) => {
    setFormData({
      ...formData,
      category,
      estimatedCost: calculateTaskCost(formData.estimatedHours, category)
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Basic Information */}
      <div className="space-y-4">
        <h4 className="font-medium text-gray-900">Basic Information</h4>
        
        <FormField
          label="Task Name"
          value={formData.name}
          onChange={(value) => setFormData({ ...formData, name: value as string })}
          required
        />

        <FormField
          label="Description"
          type="textarea"
          value={formData.description}
          onChange={(value) => setFormData({ ...formData, description: value as string })}
          placeholder="Detailed description of the task..."
          required
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField
            label="Task Category"
            type="select"
            value={formData.category || 'labor'}
            onChange={(value) => handleCategoryChange(value as string)}
            options={categoryOptions}
            required
          />
          <FormField
            label="Assigned To"
            type="select"
            value={formData.assignedTo}
            onChange={(value) => handleEmployeeChange(value as string)}
            options={employeeOptions}
          />
          <FormField
            label="Status"
            type="select"
            value={formData.status}
            onChange={(value) => setFormData({ ...formData, status: value as ProjectTask['status'] })}
            options={statusOptions}
            required
          />
        </div>
        
        <FormField
          label="Priority"
          type="select"
          value={formData.priority}
          onChange={(value) => setFormData({ ...formData, priority: value as ProjectTask['priority'] })}
          options={priorityOptions}
          required
        />
      </div>

      {/* Timeline */}
      <div className="space-y-4">
        <h4 className="font-medium text-gray-900">Timeline</h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            label="Estimated Start Date"
            type="date"
            value={formData.estimatedStartDate}
            onChange={(value) => handleStartDateChange(value as string)}
            required
          />
          <FormField
            label="Estimated End Date"
            type="date"
            value={formData.estimatedEndDate}
            onChange={(value) => handleEndDateChange(value as string)}
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            label="Actual Start Date"
            type="date"
            value={formData.actualStartDate}
            onChange={(value) => setFormData({ ...formData, actualStartDate: value as string })}
          />
          <FormField
            label="Actual End Date"
            type="date"
            value={formData.actualEndDate}
            onChange={(value) => setFormData({ ...formData, actualEndDate: value as string })}
          />
        </div>
      </div>

      {/* Effort and Cost */}
      <div className="space-y-4">
        <h4 className="font-medium text-gray-900">Effort and Cost</h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            label="Estimated Hours"
            type="number"
            value={formData.estimatedHours}
            onChange={(value) => handleHoursChange(value as number)}
            required
          />
          <FormField
            label="Actual Hours"
            type="number"
            value={formData.actualHours}
            onChange={(value) => setFormData({ ...formData, actualHours: value as number })}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            label="Estimated Cost ($)"
            type="number"
            value={formData.estimatedCost}
            onChange={(value) => setFormData({ ...formData, estimatedCost: value as number })}
            required
          />
          <FormField
            label="Actual Cost ($)"
            type="number"
            value={formData.actualCost}
            onChange={(value) => setFormData({ ...formData, actualCost: value as number })}
          />
        </div>

        <FormField
          label="Progress (%)"
          type="number"
          value={formData.progress}
          onChange={(value) => setFormData({ ...formData, progress: Math.min(100, Math.max(0, value as number)) })}
          min={0}
          max={100}
        />
      </div>

      {/* Notes */}
      <FormField
        label="Notes"
        type="textarea"
        value={formData.notes}
        onChange={(value) => setFormData({ ...formData, notes: value as string })}
        placeholder="Additional notes about this task..."
      />

      {/* Task Summary */}
      <div className="bg-green-50 p-4 rounded-lg">
        <h4 className="font-medium text-green-900 mb-2">Task Summary</h4>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-green-700 font-medium">Hours:</span>
            <span className="ml-2 text-green-900">{formData.estimatedHours}h</span>
          </div>
          <div>
            <span className="text-green-700 font-medium">Cost:</span>
            <span className="ml-2 text-green-900">${formData.estimatedCost.toLocaleString()}</span>
          </div>
          <div>
            <span className="text-green-700 font-medium">Progress:</span>
            <span className="ml-2 text-green-900">{formData.progress}%</span>
          </div>
          <div>
            <span className="text-green-700 font-medium">Priority:</span>
            <span className="ml-2 text-green-900">{formData.priority}</span>
          </div>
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
          {task ? 'Update Task' : 'Create Task'}
        </button>
      </div>
    </form>
  );
};

export default TaskForm;