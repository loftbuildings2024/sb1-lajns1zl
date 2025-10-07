import React, { useState } from 'react';
import FormField from '../Common/FormField';
import { Account } from '../../types';

interface AccountFormProps {
  account?: Account;
  parentAccount?: Account;
  defaultClassification: Account['classification'];
  onSubmit: (account: Omit<Account, 'id' | 'subAccounts' | 'level'>) => void;
  onCancel: () => void;
}

const AccountForm: React.FC<AccountFormProps> = ({ 
  account, 
  parentAccount,
  defaultClassification, 
  onSubmit, 
  onCancel 
}) => {
  const [formData, setFormData] = useState({
    code: account?.code || '',
    name: account?.name || '',
    classification: account?.classification || defaultClassification,
    normalBalance: account?.normalBalance || (
      defaultClassification === 'assets' || defaultClassification === 'expenses' ? 'debit' : 'credit'
    ) as 'debit' | 'credit',
    parentId: account?.parentId || parentAccount?.id || '',
    isActive: account?.isActive ?? true,
    balance: account?.balance || 0,
    description: account?.description || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const classificationOptions = [
    { value: 'assets', label: 'Assets' },
    { value: 'liabilities', label: 'Liabilities' },
    { value: 'equity', label: 'Equity' },
    { value: 'revenues', label: 'Revenues' },
    { value: 'expenses', label: 'Expenses' }
  ];

  const normalBalanceOptions = [
    { value: 'debit', label: 'Debit' },
    { value: 'credit', label: 'Credit' }
  ];

  const statusOptions = [
    { value: 'true', label: 'Active' },
    { value: 'false', label: 'Inactive' }
  ];

  // Auto-set normal balance based on classification
  const handleClassificationChange = (classification: string) => {
    const newClassification = classification as Account['classification'];
    const defaultNormalBalance = 
      newClassification === 'assets' || newClassification === 'expenses' ? 'debit' : 'credit';
    
    setFormData({
      ...formData,
      classification: newClassification,
      normalBalance: defaultNormalBalance
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {parentAccount && (
        <div className="bg-blue-50 p-4 rounded-lg">
          <h4 className="font-medium text-blue-900 mb-2">Parent Account</h4>
          <p className="text-blue-800">
            <span className="font-mono bg-blue-100 px-2 py-1 rounded">{parentAccount.code}</span>
            <span className="ml-2">{parentAccount.name}</span>
          </p>
          <p className="text-sm text-blue-700 mt-1">
            This will be created as a sub-account under the parent account above.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Account Code"
          value={formData.code}
          onChange={(value) => setFormData({ ...formData, code: value as string })}
          placeholder={parentAccount ? `${parentAccount.code}-001` : "e.g., 1001"}
          required
        />
        <FormField
          label="Account Name"
          value={formData.name}
          onChange={(value) => setFormData({ ...formData, name: value as string })}
          placeholder="e.g., Cash"
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Classification"
          type="select"
          value={formData.classification}
          onChange={(value) => handleClassificationChange(value as string)}
          options={classificationOptions}
          required
          className={parentAccount ? 'opacity-50 pointer-events-none' : ''}
        />
        <FormField
          label="Normal Balance"
          type="select"
          value={formData.normalBalance}
          onChange={(value) => setFormData({ ...formData, normalBalance: value as 'debit' | 'credit' })}
          options={normalBalanceOptions}
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Current Balance ($)"
          type="number"
          value={formData.balance}
          onChange={(value) => setFormData({ ...formData, balance: value as number })}
        />
        <FormField
          label="Status"
          type="select"
          value={formData.isActive.toString()}
          onChange={(value) => setFormData({ ...formData, isActive: value === 'true' })}
          options={statusOptions}
          required
        />
      </div>

      <FormField
        label="Description"
        type="textarea"
        value={formData.description}
        onChange={(value) => setFormData({ ...formData, description: value as string })}
        placeholder="Optional description of the account..."
      />

      {/* Special Account Types Guide */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h4 className="font-medium text-gray-900 mb-2">Special Account Types</h4>
        <div className="text-sm text-gray-700 space-y-1">
          <p><strong>Contra Assets:</strong> Use Credit normal balance for accounts like "Accumulated Depreciation"</p>
          <p><strong>Depreciation Accounts:</strong> Create under Fixed Assets with Credit normal balance</p>
          <p><strong>Sub-Accounts:</strong> Use parent account code as prefix (e.g., 1003-001, 1003-002)</p>
        </div>
      </div>

      {/* Classification Guide */}
      <div className="bg-blue-50 p-4 rounded-lg">
        <h4 className="font-medium text-blue-900 mb-2">Account Classification Guide</h4>
        <div className="text-sm text-blue-800 space-y-1">
          <p><strong>Assets:</strong> Resources owned by the company (Cash, Equipment, Inventory) - Normal Balance: Debit</p>
          <p><strong>Liabilities:</strong> Debts owed by the company (Accounts Payable, Loans) - Normal Balance: Credit</p>
          <p><strong>Equity:</strong> Owner's stake in the company (Capital, Retained Earnings) - Normal Balance: Credit</p>
          <p><strong>Revenues:</strong> Income earned from operations (Sales, Service Revenue) - Normal Balance: Credit</p>
          <p><strong>Expenses:</strong> Costs incurred in operations (Materials, Labor, Rent) - Normal Balance: Debit</p>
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
          {account ? 'Update Account' : 'Add Account'}
        </button>
      </div>
    </form>
  );
};

export default AccountForm;