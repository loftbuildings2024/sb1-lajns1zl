import React, { useState } from 'react';
import { AssetMovement } from '../../types';
import { mockProjects } from '../../data/mockData';
import FormField from '../Common/FormField';

interface AssetMovementFormProps {
  assetId: string;
  assetName: string;
  monthlyDepreciation: number;
  movement?: AssetMovement;
  onSubmit: (movement: Omit<AssetMovement, 'id' | 'depreciationCharged'>) => void;
  onCancel: () => void;
}

const AssetMovementForm: React.FC<AssetMovementFormProps> = ({ 
  assetId, 
  assetName, 
  monthlyDepreciation,
  movement, 
  onSubmit, 
  onCancel 
}) => {
  const [formData, setFormData] = useState({
    assetId,
    fromLocation: movement?.fromLocation || '',
    toLocation: movement?.toLocation || '',
    projectId: movement?.projectId || '',
    arrivalDate: movement?.arrivalDate || '',
    departureDate: movement?.departureDate || '',
    notes: movement?.notes || '',
    movementType: movement?.movementType || 'deployment'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Calculate depreciation based on time period
    let depreciationCharged = 0;
    if (formData.arrivalDate && formData.departureDate) {
      const arrival = new Date(formData.arrivalDate);
      const departure = new Date(formData.departureDate);
      const daysDiff = Math.ceil((departure.getTime() - arrival.getTime()) / (1000 * 60 * 60 * 24));
      const monthsDiff = daysDiff / 30.44; // Average days per month
      depreciationCharged = monthsDiff * monthlyDepreciation;
    } else if (formData.arrivalDate && !formData.departureDate) {
      // If only arrival date, calculate from arrival to current date
      const arrival = new Date(formData.arrivalDate);
      const now = new Date();
      const daysDiff = Math.ceil((now.getTime() - arrival.getTime()) / (1000 * 60 * 60 * 24));
      const monthsDiff = daysDiff / 30.44;
      depreciationCharged = monthsDiff * monthlyDepreciation;
    }

    // Get project name
    const project = mockProjects.find(p => p.id === formData.projectId);
    const projectName = project ? project.name : formData.toLocation;

    onSubmit({
      ...formData,
      projectName
    });
  };

  const movementTypeOptions = [
    { value: 'deployment', label: 'Deployment' },
    { value: 'transfer', label: 'Transfer' },
    { value: 'maintenance', label: 'Maintenance' },
    { value: 'return', label: 'Return' }
  ];

  const projectOptions = [
    ...mockProjects.map(project => ({
      value: project.id,
      label: project.name
    })),
    { value: 'maintenance', label: 'Maintenance Facility' }
  ];

  const handleProjectChange = (projectId: string) => {
    const project = mockProjects.find(p => p.id === projectId);
    setFormData({
      ...formData,
      projectId,
      toLocation: project ? project.name : 'Maintenance Facility'
    });
  };

  const calculateDepreciation = () => {
    if (formData.arrivalDate && formData.departureDate) {
      const arrival = new Date(formData.arrivalDate);
      const departure = new Date(formData.departureDate);
      const daysDiff = Math.ceil((departure.getTime() - arrival.getTime()) / (1000 * 60 * 60 * 24));
      const monthsDiff = daysDiff / 30.44;
      return monthsDiff * monthlyDepreciation;
    } else if (formData.arrivalDate) {
      const arrival = new Date(formData.arrivalDate);
      const now = new Date();
      const daysDiff = Math.ceil((now.getTime() - arrival.getTime()) / (1000 * 60 * 60 * 24));
      const monthsDiff = daysDiff / 30.44;
      return monthsDiff * monthlyDepreciation;
    }
    return 0;
  };

  const getDaysDifference = () => {
    if (formData.arrivalDate && formData.departureDate) {
      const arrival = new Date(formData.arrivalDate);
      const departure = new Date(formData.departureDate);
      return Math.ceil((departure.getTime() - arrival.getTime()) / (1000 * 60 * 60 * 24));
    } else if (formData.arrivalDate) {
      const arrival = new Date(formData.arrivalDate);
      const now = new Date();
      return Math.ceil((now.getTime() - arrival.getTime()) / (1000 * 60 * 60 * 24));
    }
    return 0;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Asset Information */}
      <div className="bg-blue-50 p-4 rounded-lg">
        <h4 className="font-medium text-blue-900 mb-2">Asset Information</h4>
        <p className="text-blue-800">
          <span className="font-semibold">{assetName}</span>
          <span className="ml-2 text-sm">Monthly Depreciation: ${monthlyDepreciation.toLocaleString()}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Movement Type"
          type="select"
          value={formData.movementType}
          onChange={(value) => setFormData({ ...formData, movementType: value as AssetMovement['movementType'] })}
          options={movementTypeOptions}
          required
        />
        <FormField
          label="From Location"
          value={formData.fromLocation}
          onChange={(value) => setFormData({ ...formData, fromLocation: value as string })}
          placeholder="Current location (optional)"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Project/Destination"
          type="select"
          value={formData.projectId}
          onChange={(value) => handleProjectChange(value as string)}
          options={projectOptions}
          required
        />
        <FormField
          label="To Location"
          value={formData.toLocation}
          onChange={(value) => setFormData({ ...formData, toLocation: value as string })}
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Arrival Date"
          type="date"
          value={formData.arrivalDate}
          onChange={(value) => setFormData({ ...formData, arrivalDate: value as string })}
          required
        />
        <FormField
          label="Departure Date"
          type="date"
          value={formData.departureDate}
          onChange={(value) => setFormData({ ...formData, departureDate: value as string })}
        />
      </div>

      <FormField
        label="Notes"
        type="textarea"
        value={formData.notes}
        onChange={(value) => setFormData({ ...formData, notes: value as string })}
        placeholder="Additional notes about the movement..."
      />

      {/* Depreciation Calculation */}
      <div className="bg-green-50 p-4 rounded-lg">
        <h4 className="font-medium text-green-900 mb-2">Depreciation Calculation</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-green-700 font-medium">Period (Days):</span>
            <span className="ml-2 font-bold text-green-900">{getDaysDifference()}</span>
          </div>
          <div>
            <span className="text-green-700 font-medium">Period (Months):</span>
            <span className="ml-2 font-bold text-green-900">{(getDaysDifference() / 30.44).toFixed(2)}</span>
          </div>
          <div>
            <span className="text-green-700 font-medium">Depreciation Charged:</span>
            <span className="ml-2 font-bold text-green-900">${calculateDepreciation().toLocaleString()}</span>
          </div>
        </div>
        <p className="text-sm text-green-700 mt-2">
          {formData.movementType === 'maintenance' 
            ? 'Note: Depreciation is calculated during maintenance periods unless asset status is set to exclude maintenance costs.'
            : 'Depreciation will be automatically charged to the project for the period the asset is deployed.'
          }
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
          {movement ? 'Update Movement' : 'Record Movement'}
        </button>
      </div>
    </form>
  );
};

export default AssetMovementForm;