import React, { useState } from 'react';
import { Contract } from '../../types';
import { mockProjects } from '../../data/mockData';
import FormField from '../Common/FormField';

interface ContractFormProps {
  contract?: Contract;
  onSubmit: (contract: Omit<Contract, 'id'>) => void;
  onCancel: () => void;
}

const ContractForm: React.FC<ContractFormProps> = ({ contract, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    projectId: contract?.projectId || '',
    clientName: contract?.clientName || '',
    contractType: contract?.contractType || 'project',
    scope: contract?.scope || '',
    value: contract?.value || 0,
    startDate: contract?.startDate || '',
    endDate: contract?.endDate || '',
    paymentTerms: contract?.paymentTerms || '',
    status: contract?.status || 'draft'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const contractTypeOptions = [
    { value: 'project', label: 'Project Contract' },
    { value: 'subcontractor', label: 'Subcontractor Agreement' }
  ];

  const statusOptions = [
    { value: 'draft', label: 'Draft' },
    { value: 'active', label: 'Active' },
    { value: 'completed', label: 'Completed' }
  ];

  const projectOptions = mockProjects.map(project => ({
    value: project.id,
    label: project.name
  }));

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Project"
          type="select"
          value={formData.projectId}
          onChange={(value) => setFormData({ ...formData, projectId: value as string })}
          options={projectOptions}
          required
        />
        <FormField
          label="Client Name"
          value={formData.clientName}
          onChange={(value) => setFormData({ ...formData, clientName: value as string })}
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Contract Type"
          type="select"
          value={formData.contractType}
          onChange={(value) => setFormData({ ...formData, contractType: value as Contract['contractType'] })}
          options={contractTypeOptions}
          required
        />
        <FormField
          label="Status"
          type="select"
          value={formData.status}
          onChange={(value) => setFormData({ ...formData, status: value as Contract['status'] })}
          options={statusOptions}
          required
        />
      </div>

      <FormField
        label="Contract Value ($)"
        type="number"
        value={formData.value}
        onChange={(value) => setFormData({ ...formData, value: value as number })}
        required
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Start Date"
          type="date"
          value={formData.startDate}
          onChange={(value) => setFormData({ ...formData, startDate: value as string })}
          required
        />
        <FormField
          label="End Date"
          type="date"
          value={formData.endDate}
          onChange={(value) => setFormData({ ...formData, endDate: value as string })}
          required
        />
      </div>

      <FormField
        label="Scope of Work"
        type="textarea"
        value={formData.scope}
        onChange={(value) => setFormData({ ...formData, scope: value as string })}
        placeholder="Detailed description of work to be performed..."
        required
      />

      <FormField
        label="Payment Terms"
        type="textarea"
        value={formData.paymentTerms}
        onChange={(value) => setFormData({ ...formData, paymentTerms: value as string })}
        placeholder="Payment schedule and terms..."
        required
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
          {contract ? 'Update Contract' : 'Create Contract'}
        </button>
      </div>
    </form>
  );
};

export default ContractForm;