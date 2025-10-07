import React, { useState } from 'react';
import FormField from '../Common/FormField';

interface Service {
  id: string;
  name: string;
  description: string;
  unitCost: number;
  unit: string;
  category: string;
}

interface ServiceFormProps {
  service?: Service;
  onSubmit: (service: Omit<Service, 'id'>) => void;
  onCancel: () => void;
  defaultCategory?: string;
}

const ServiceForm: React.FC<ServiceFormProps> = ({ service, onSubmit, onCancel, defaultCategory }) => {
  const [formData, setFormData] = useState({
    name: service?.name || '',
    description: service?.description || '',
    unitCost: service?.unitCost || 0,
    unit: service?.unit || '',
    category: service?.category || defaultCategory || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const unitOptions = [
    { value: 'hour', label: 'Hour' },
    { value: 'day', label: 'Day' },
    { value: 'piece', label: 'Piece' },
    { value: 'square meter', label: 'Square Meter' },
    { value: 'cubic meter', label: 'Cubic Meter' },
    { value: 'meter', label: 'Meter' },
    { value: 'project', label: 'Project' }
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField
        label="Service Name"
        value={formData.name}
        onChange={(value) => setFormData({ ...formData, name: value as string })}
        required
      />

      <FormField
        label="Description"
        type="textarea"
        value={formData.description}
        onChange={(value) => setFormData({ ...formData, description: value as string })}
        placeholder="Detailed description of the service..."
        required
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Unit Cost ($)"
          type="number"
          value={formData.unitCost}
          onChange={(value) => setFormData({ ...formData, unitCost: value as number })}
          required
        />
        <FormField
          label="Unit"
          type="select"
          value={formData.unit}
          onChange={(value) => setFormData({ ...formData, unit: value as string })}
          options={unitOptions}
          required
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
          {service ? 'Update Service' : 'Add Service'}
        </button>
      </div>
    </form>
  );
};

export default ServiceForm;