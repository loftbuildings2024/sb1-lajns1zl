import React, { useState } from 'react';
import { Asset, Account } from '../../types';
import { mockProjects, mockPurchaseInvoices } from '../../data/mockData';
import FormField from '../Common/FormField';

interface AssetFormProps {
  asset?: Asset;
  onSubmit: (asset: Omit<Asset, 'id' | 'movementLog' | 'maintenanceLog'>) => void;
  onCancel: () => void;
}

const AssetForm: React.FC<AssetFormProps> = ({ asset, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: asset?.name || '',
    category: asset?.category || '',
    purchaseDate: asset?.purchaseDate || '',
    purchaseCost: asset?.purchaseCost || 0,
    currentValue: asset?.currentValue || 0,
    depreciationYears: asset?.depreciationYears || 5,
    monthlyDepreciation: asset?.monthlyDepreciation || 0,
    purchaseInvoiceId: asset?.purchaseInvoiceId || '',
    purchaseInvoiceNumber: asset?.purchaseInvoiceNumber || '',
    depreciationExpenseAccount: asset?.depreciationExpenseAccount || '',
    accumulatedDepreciationAccount: asset?.accumulatedDepreciationAccount || '',
    currentProject: asset?.currentProject || '',
    status: asset?.status || 'available'
  });

  // Mock expense accounts (in real app, these would come from chart of accounts)
  const expenseAccounts = [
    { value: '5003-001', label: '5003-001 - Depreciation Expense - Equipment' },
    { value: '5003-002', label: '5003-002 - Depreciation Expense - Vehicles' },
    { value: '5003-003', label: '5003-003 - Depreciation Expense - Tools' },
    { value: '5003-004', label: '5003-004 - Depreciation Expense - Technology' }
  ];

  // Mock asset accounts (in real app, these would come from chart of accounts)
  const assetAccounts = [
    { value: '1003-003', label: '1003-003 - Accumulated Depreciation - Equipment' },
    { value: '1003-004', label: '1003-004 - Accumulated Depreciation - Vehicles' },
    { value: '1003-005', label: '1003-005 - Accumulated Depreciation - Tools' },
    { value: '1003-006', label: '1003-006 - Accumulated Depreciation - Technology' }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Calculate monthly depreciation if not manually set
    const monthlyDepreciation = formData.monthlyDepreciation || 
      (formData.purchaseCost / formData.depreciationYears / 12);
    
    onSubmit({
      ...formData,
      monthlyDepreciation
    });
  };

  const categoryOptions = [
    { value: 'Heavy Machinery', label: 'Heavy Machinery' },
    { value: 'Vehicles', label: 'Vehicles' },
    { value: 'Equipment', label: 'Equipment' },
    { value: 'Tools', label: 'Tools' },
    { value: 'Technology', label: 'Technology' },
    { value: 'Office Equipment', label: 'Office Equipment' }
  ];

  const statusOptions = [
    { value: 'available', label: 'Available' },
    { value: 'operating', label: 'Operating' },
    { value: 'maintenance', label: 'Maintenance' }
  ];

  const projectOptions = mockProjects
    .filter(p => p.id !== 'maintenance')
    .map(project => ({
      value: project.id,
      label: project.name
    }));

  const invoiceOptions = mockPurchaseInvoices.map(invoice => ({
    value: invoice.id,
    label: `${invoice.invoiceNumber} - ${invoice.supplier} ($${invoice.total.toLocaleString()})`
  }));

  // Auto-populate invoice number when invoice is selected
  const handleInvoiceChange = (invoiceId: string) => {
    const invoice = mockPurchaseInvoices.find(inv => inv.id === invoiceId);
    if (invoice) {
      setFormData({
        ...formData,
        purchaseInvoiceId: invoiceId,
        purchaseInvoiceNumber: invoice.invoiceNumber,
        purchaseCost: invoice.total,
        currentValue: invoice.total,
        purchaseDate: invoice.date,
        monthlyDepreciation: invoice.total / formData.depreciationYears / 12
      });
    }
  };

  // Auto-calculate monthly depreciation when purchase cost or years change
  const calculateMonthlyDepreciation = () => {
    if (formData.purchaseCost > 0 && formData.depreciationYears > 0) {
      return formData.purchaseCost / formData.depreciationYears / 12;
    }
    return 0;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Asset Name"
          value={formData.name}
          onChange={(value) => setFormData({ ...formData, name: value as string })}
          required
        />
        <FormField
          label="Category"
          type="select"
          value={formData.category}
          onChange={(value) => setFormData({ ...formData, category: value as string })}
          options={categoryOptions}
          required
        />
      </div>

      {/* Purchase Invoice Selection */}
      <div className="bg-blue-50 p-4 rounded-lg">
        <h4 className="font-medium text-blue-900 mb-3">Purchase Information</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            label="Purchase Invoice"
            type="select"
            value={formData.purchaseInvoiceId}
            onChange={(value) => handleInvoiceChange(value as string)}
            options={invoiceOptions}
            required
          />
          <FormField
            label="Invoice Number"
            value={formData.purchaseInvoiceNumber}
            onChange={(value) => setFormData({ ...formData, purchaseInvoiceNumber: value as string })}
            className="opacity-50 pointer-events-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Purchase Date"
          type="date"
          value={formData.purchaseDate}
          onChange={(value) => setFormData({ ...formData, purchaseDate: value as string })}
          required
        />
        <FormField
          label="Status"
          type="select"
          value={formData.status}
          onChange={(value) => setFormData({ ...formData, status: value as Asset['status'] })}
          options={statusOptions}
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <FormField
          label="Purchase Cost ($)"
          type="number"
          value={formData.purchaseCost}
          onChange={(value) => {
            const cost = value as number;
            setFormData({ 
              ...formData, 
              purchaseCost: cost,
              currentValue: cost,
              monthlyDepreciation: cost > 0 && formData.depreciationYears > 0 ? cost / formData.depreciationYears / 12 : 0
            });
          }}
          required
        />
        <FormField
          label="Current Value ($)"
          type="number"
          value={formData.currentValue}
          onChange={(value) => setFormData({ ...formData, currentValue: value as number })}
          required
        />
        <FormField
          label="Depreciation Years"
          type="number"
          value={formData.depreciationYears}
          onChange={(value) => {
            const years = value as number;
            setFormData({ 
              ...formData, 
              depreciationYears: years,
              monthlyDepreciation: formData.purchaseCost > 0 && years > 0 ? formData.purchaseCost / years / 12 : 0
            });
          }}
          min={1}
          required
        />
      </div>

      {/* Chart of Accounts Integration */}
      <div className="bg-green-50 p-4 rounded-lg">
        <h4 className="font-medium text-green-900 mb-3">Chart of Accounts Integration</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            label="Depreciation Expense Account"
            type="select"
            value={formData.depreciationExpenseAccount}
            onChange={(value) => setFormData({ ...formData, depreciationExpenseAccount: value as string })}
            options={expenseAccounts}
            required
          />
          <FormField
            label="Accumulated Depreciation Account"
            type="select"
            value={formData.accumulatedDepreciationAccount}
            onChange={(value) => setFormData({ ...formData, accumulatedDepreciationAccount: value as string })}
            options={assetAccounts}
            required
          />
        </div>
        <p className="text-sm text-green-700 mt-2">
          These accounts will be automatically updated when depreciation is calculated and asset movements are recorded.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Monthly Depreciation ($)"
          type="number"
          value={formData.monthlyDepreciation}
          onChange={(value) => setFormData({ ...formData, monthlyDepreciation: value as number })}
        />
        <FormField
          label="Current Project"
          type="select"
          value={formData.currentProject}
          onChange={(value) => setFormData({ ...formData, currentProject: value as string })}
          options={projectOptions}
        />
      </div>

      {/* Depreciation Summary */}
      <div className="bg-purple-50 p-4 rounded-lg">
        <h4 className="font-medium text-purple-900 mb-2">Depreciation Summary</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-purple-700 font-medium">Annual Depreciation:</span>
            <span className="ml-2 font-bold text-purple-900">
              ${(formData.monthlyDepreciation * 12).toLocaleString()}
            </span>
          </div>
          <div>
            <span className="text-purple-700 font-medium">Monthly Depreciation:</span>
            <span className="ml-2 font-bold text-purple-900">
              ${formData.monthlyDepreciation.toLocaleString()}
            </span>
          </div>
          <div>
            <span className="text-purple-700 font-medium">Calculated Monthly:</span>
            <span className="ml-2 font-bold text-green-900">
              ${calculateMonthlyDepreciation().toLocaleString()}
            </span>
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
          {asset ? 'Update Asset' : 'Add Asset'}
        </button>
      </div>
    </form>
  );
};

export default AssetForm;