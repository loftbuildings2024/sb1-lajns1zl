import React, { useState } from 'react';
import { Contractor } from '../../types';
import FormField from '../Common/FormField';

interface ContractorFormProps {
  contractor?: Contractor;
  onSubmit: (contractor: Omit<Contractor, 'id'>) => void;
  onCancel: () => void;
}

const ContractorForm: React.FC<ContractorFormProps> = ({ contractor, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: contractor?.name || '',
    trade: contractor?.trade || '',
    email: contractor?.email || '',
    phone: contractor?.phone || '',
    rating: contractor?.rating || 0,
    projectsCompleted: contractor?.projectsCompleted || 0,
    hourlyRate: contractor?.hourlyRate || 0,
    currentProjects: contractor?.currentProjects || []
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const tradeOptions = [
    { value: 'General Construction', label: 'General Construction' },
    { value: 'Electrical', label: 'Electrical' },
    { value: 'Plumbing', label: 'Plumbing' },
    { value: 'HVAC', label: 'HVAC' },
    { value: 'Roofing', label: 'Roofing' },
    { value: 'Flooring', label: 'Flooring' },
    { value: 'Painting', label: 'Painting' },
    { value: 'Masonry', label: 'Masonry' }
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Contractor Name"
          value={formData.name}
          onChange={(value) => setFormData({ ...formData, name: value as string })}
          required
        />
        <FormField
          label="Trade/Specialty"
          type="select"
          value={formData.trade}
          onChange={(value) => setFormData({ ...formData, trade: value as string })}
          options={tradeOptions}
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Email"
          type="email"
          value={formData.email}
          onChange={(value) => setFormData({ ...formData, email: value as string })}
          required
        />
        <FormField
          label="Phone"
          value={formData.phone}
          onChange={(value) => setFormData({ ...formData, phone: value as string })}
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <FormField
          label="Hourly Rate ($)"
          type="number"
          value={formData.hourlyRate}
          onChange={(value) => setFormData({ ...formData, hourlyRate: value as number })}
          required
        />
        <FormField
          label="Projects Completed"
          type="number"
          value={formData.projectsCompleted}
          onChange={(value) => setFormData({ ...formData, projectsCompleted: value as number })}
        />
        <FormField
          label="Rating (1-5)"
          type="number"
          value={formData.rating}
          onChange={(value) => setFormData({ ...formData, rating: Math.min(5, Math.max(1, value as number)) })}
        />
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
          {contractor ? 'Update Contractor' : 'Add Contractor'}
        </button>
      </div>
    </form>
  );
};

export default ContractorForm;