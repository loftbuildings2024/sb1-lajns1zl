import React, { useState } from 'react';
import { FinancialRecord } from '../../types';
import { mockProjects } from '../../data/mockData';
import FormField from '../Common/FormField';

interface FinancialFormProps {
  financial?: FinancialRecord;
  onSubmit: (financial: Omit<FinancialRecord, 'id'>) => void;
  onCancel: () => void;
}

const FinancialForm: React.FC<FinancialFormProps> = ({ financial, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    projectId: financial?.projectId || '',
    type: financial?.type || 'expense',
    category: financial?.category || '',
    amount: financial?.amount || 0,
    description: financial?.description || '',
    date: financial?.date || new Date().toISOString().split('T')[0],
    recipientPayee: financial?.recipientPayee || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const typeOptions = [
    { value: 'income', label: 'Income' },
    { value: 'expense', label: 'Expense' }
  ];

  const incomeCategories = [
    { value: 'Payment', label: 'Client Payment' },
    { value: 'Milestone', label: 'Milestone Payment' },
    { value: 'Final Payment', label: 'Final Payment' },
    { value: 'Advance', label: 'Advance Payment' },
    { value: 'Other Income', label: 'Other Income' }
  ];

  const expenseCategories = [
    { value: 'Materials', label: 'Materials' },
    { value: 'Labor', label: 'Labor' },
    { value: 'Equipment', label: 'Equipment' },
    { value: 'Subcontractor', label: 'Subcontractor' },
    { value: 'Transportation', label: 'Transportation' },
    { value: 'Permits', label: 'Permits & Licenses' },
    { value: 'Insurance', label: 'Insurance' },
    { value: 'Utilities', label: 'Utilities' },
    { value: 'Office', label: 'Office Expenses' },
    { value: 'Other', label: 'Other Expenses' }
  ];

  const categoryOptions = formData.type === 'income' ? incomeCategories : expenseCategories;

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
          label="Type"
          type="select"
          value={formData.type}
          onChange={(value) => setFormData({ ...formData, type: value as FinancialRecord['type'], category: '' })}
          options={typeOptions}
          required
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
          label="Amount ($)"
          type="number"
          value={formData.amount}
          onChange={(value) => setFormData({ ...formData, amount: value as number })}
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Date"
          type="date"
          value={formData.date}
          onChange={(value) => setFormData({ ...formData, date: value as string })}
          required
        />
        <FormField
          label={formData.type === 'income' ? 'Payer' : 'Recipient'}
          value={formData.recipientPayee}
          onChange={(value) => setFormData({ ...formData, recipientPayee: value as string })}
          required
        />
      </div>

      <FormField
        label="Description"
        type="textarea"
        value={formData.description}
        onChange={(value) => setFormData({ ...formData, description: value as string })}
        placeholder="Detailed description of the transaction..."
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
          {financial ? 'Update Record' : 'Add Record'}
        </button>
      </div>
    </form>
  );
};

export default FinancialForm;