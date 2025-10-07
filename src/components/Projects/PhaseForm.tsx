import React, { useState } from 'react';
import { ProjectPhase } from '../../types';
import FormField from '../Common/FormField';

interface PhaseFormProps {
  phase?: ProjectPhase;
  projectId: string;
  onSubmit: (phase: Omit<ProjectPhase, 'id' | 'projectId' | 'tasks'>) => void;
  onCancel: () => void;
}

const PhaseForm: React.FC<PhaseFormProps> = ({ phase, projectId, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: phase?.name || '',
    description: phase?.description || '',
    order: phase?.order || 1,
    status: phase?.status || 'not-started',
    estimatedStartDate: phase?.estimatedStartDate || '',
    estimatedEndDate: phase?.estimatedEndDate || '',
    actualStartDate: phase?.actualStartDate || '',
    actualEndDate: phase?.actualEndDate || '',
    estimatedCost: phase?.estimatedCost || 0,
    actualCost: phase?.actualCost || 0,
    estimatedDuration: phase?.estimatedDuration || 0,
    actualDuration: phase?.actualDuration || 0,
    progress: phase?.progress || 0,
    dependencies: phase?.dependencies || [],
    notes: phase?.notes || ''
  });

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

  // Auto-calculate duration when dates change
  const calculateDuration = (startDate: string, endDate: string) => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays;
    }
    return 0;
  };

  const handleStartDateChange = (date: string) => {
    setFormData({
      ...formData,
      estimatedStartDate: date,
      estimatedDuration: calculateDuration(date, formData.estimatedEndDate)
    });
  };

  const handleEndDateChange = (date: string) => {
    setFormData({
      ...formData,
      estimatedEndDate: date,
      estimatedDuration: calculateDuration(formData.estimatedStartDate, date)
    });
  };

  const handleActualStartDateChange = (date: string) => {
    setFormData({
      ...formData,
      actualStartDate: date,
      actualDuration: calculateDuration(date, formData.actualEndDate || '')
    });
  };

  const handleActualEndDateChange = (date: string) => {
    setFormData({
      ...formData,
      actualEndDate: date,
      actualDuration: calculateDuration(formData.actualStartDate, date)
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Basic Information */}
      <div className="space-y-4">
        <h4 className="font-medium text-gray-900">Basic Information</h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            label="Phase Name"
            value={formData.name}
            onChange={(value) => setFormData({ ...formData, name: value as string })}
            required
          />
          <FormField
            label="Order"
            type="number"
            value={formData.order}
            onChange={(value) => setFormData({ ...formData, order: value as number })}
            min={1}
            required
          />
        </div>

        <FormField
          label="Description"
          type="textarea"
          value={formData.description}
          onChange={(value) => setFormData({ ...formData, description: value as string })}
          placeholder="Detailed description of the phase..."
          required
        />

        <FormField
          label="Status"
          type="select"
          value={formData.status}
          onChange={(value) => setFormData({ ...formData, status: value as ProjectPhase['status'] })}
          options={statusOptions}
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
            onChange={(value) => handleActualStartDateChange(value as string)}
          />
          <FormField
            label="Actual End Date"
            type="date"
            value={formData.actualEndDate}
            onChange={(value) => handleActualEndDateChange(value as string)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            label="Estimated Duration (Days)"
            type="number"
            value={formData.estimatedDuration}
            onChange={(value) => setFormData({ ...formData, estimatedDuration: value as number })}
            className="opacity-50 pointer-events-none"
          />
          <FormField
            label="Actual Duration (Days)"
            type="number"
            value={formData.actualDuration}
            onChange={(value) => setFormData({ ...formData, actualDuration: value as number })}
            className="opacity-50 pointer-events-none"
          />
        </div>
      </div>

      {/* Cost and Progress */}
      <div className="space-y-4">
        <h4 className="font-medium text-gray-900">Cost and Progress</h4>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
          <FormField
            label="Progress (%)"
            type="number"
            value={formData.progress}
            onChange={(value) => setFormData({ ...formData, progress: Math.min(100, Math.max(0, value as number)) })}
            min={0}
            max={100}
          />
        </div>
      </div>

      {/* Notes */}
      <FormField
        label="Notes"
        type="textarea"
        value={formData.notes}
        onChange={(value) => setFormData({ ...formData, notes: value as string })}
        placeholder="Additional notes about this phase..."
      />

      {/* Summary */}
      <div className="bg-blue-50 p-4 rounded-lg">
        <h4 className="font-medium text-blue-900 mb-2">Phase Summary</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-blue-700 font-medium">Duration:</span>
            <span className="ml-2 text-blue-900">{formData.estimatedDuration} days</span>
          </div>
          <div>
            <span className="text-blue-700 font-medium">Cost:</span>
            <span className="ml-2 text-blue-900">${formData.estimatedCost.toLocaleString()}</span>
          </div>
          <div>
            <span className="text-blue-700 font-medium">Progress:</span>
            <span className="ml-2 text-blue-900">{formData.progress}%</span>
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
          {phase ? 'Update Phase' : 'Create Phase'}
        </button>
      </div>
    </form>
  );
};

export default PhaseForm;