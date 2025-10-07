import React, { useState } from 'react';
import { Material } from '../../types';
import { mockProjects } from '../../data/mockData';
import FormField from '../Common/FormField';

interface MaterialFormProps {
  material?: Material;
  onSubmit: (material: Omit<Material, 'id'>) => void;
  onCancel: () => void;
  defaultCategory?: string;
}

const MaterialForm: React.FC<MaterialFormProps> = ({ material, onSubmit, onCancel, defaultCategory }) => {
  const [formData, setFormData] = useState({
    name: material?.name || '',
    category: material?.category || defaultCategory || '',
    supplierId: material?.supplierId || '',
    supplierName: material?.supplierName || '',
    unitCost: material?.unitCost || 0,
    quantity: material?.quantity || 0,
    unit: material?.unit || '',
    projectId: material?.projectId || '',
    quality: material?.quality || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const categoryOptions = [
    { value: 'Structural', label: 'Structural' },
    { value: 'Foundation', label: 'Foundation' },
    { value: 'Electrical', label: 'Electrical' },
    { value: 'Plumbing', label: 'Plumbing' },
    { value: 'HVAC', label: 'HVAC' },
    { value: 'Finishing', label: 'Finishing' },
    { value: 'Safety', label: 'Safety' }
  ];

  const unitOptions = [
    { value: 'pieces', label: 'Pieces' },
    { value: 'cubic meters', label: 'Cubic Meters' },
    { value: 'square meters', label: 'Square Meters' },
    { value: 'meters', label: 'Meters' },
    { value: 'tons', label: 'Tons' },
    { value: 'liters', label: 'Liters' },
    { value: 'bags', label: 'Bags' }
  ];

  const qualityOptions = [
    { value: 'Standard', label: 'Standard' },
    { value: 'Premium', label: 'Premium' },
    { value: 'Grade A', label: 'Grade A' },
    { value: 'Grade B', label: 'Grade B' },
    { value: 'Commercial', label: 'Commercial' }
  ];

  const projectOptions = mockProjects.map(project => ({
    value: project.id,
    label: project.name
  }));

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Material Name"
          value={formData.name}
          onChange={(value) => setFormData({ ...formData, name: value as string })}
          required
        />
        <FormField
          label="Supplier Name"
          value={formData.supplierName}
          onChange={(value) => setFormData({ ...formData, supplierName: value as string })}
          placeholder="Enter supplier name"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Category"
          type="select"
          value={formData.category}
          onChange={(value) => setFormData({ ...formData, category: value as string })}
          options={categoryOptions}
          required
        />
        <FormField
          label="Quality"
          type="select"
          value={formData.quality}
          onChange={(value) => setFormData({ ...formData, quality: value as string })}
          options={qualityOptions}
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <FormField
          label="Quantity"
          type="number"
          value={formData.quantity}
          onChange={(value) => setFormData({ ...formData, quantity: value as number })}
          min={0}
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
        <FormField
          label="Unit Cost ($)"
          type="number"
          value={formData.unitCost}
          onChange={(value) => setFormData({ ...formData, unitCost: value as number })}
          min={0}
          step={0.01}
          required
        />
      </div>

      <FormField
        label="Assign to Project (Optional)"
        type="select"
        value={formData.projectId}
        onChange={(value) => setFormData({ ...formData, projectId: value as string })}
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
          {material ? 'Update Material' : 'Add Material'}
        </button>
      </div>
    </form>
  );
};

export default MaterialForm;