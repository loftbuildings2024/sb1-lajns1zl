import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Plus, Edit, Trash2, Building, TrendingUp, TrendingDown, DollarSign, CreditCard, FileText } from 'lucide-react';
import Modal from '../Common/Modal';
import AccountForm from './AccountForm';
import AccountStatementModal from './AccountStatementModal';
import { Account } from '../../types';

interface AccountCategory {
  id: string;
  name: string;
  classification: 'assets' | 'liabilities' | 'equity' | 'expenses' | 'revenues';
  normalBalance: 'debit' | 'credit';
  accounts: Account[];
  expanded: boolean;
  icon: React.ComponentType<any>;
  color: string;
}

const EnhancedAccountTree: React.FC = () => {
  const [categories, setCategories] = useState<AccountCategory[]>([
    {
      id: '1',
      name: 'Assets',
      classification: 'assets',
      normalBalance: 'debit',
      expanded: true,
      icon: Building,
      color: 'text-blue-600',
      accounts: [
        { 
          id: '1001', 
          code: '1001', 
          name: 'Cash', 
          classification: 'assets', 
          normalBalance: 'debit', 
          isActive: true, 
          balance: 125000, 
          level: 0 
        },
        { 
          id: '1002', 
          code: '1002', 
          name: 'Accounts Receivable', 
          classification: 'assets', 
          normalBalance: 'debit', 
          isActive: true, 
          balance: 85000, 
          level: 0 
        },
        { 
          id: '1003', 
          code: '1003', 
          name: 'Fixed Assets', 
          classification: 'assets', 
          normalBalance: 'debit', 
          isActive: true, 
          balance: 430000, 
          level: 0,
          subAccounts: [
            { 
              id: '1003-001', 
              code: '1003-001', 
              name: 'Equipment', 
              classification: 'assets', 
              normalBalance: 'debit', 
              parentId: '1003',
              isActive: true, 
              balance: 250000, 
              level: 1 
            },
            { 
              id: '1003-002', 
              code: '1003-002', 
              name: 'Vehicles', 
              classification: 'assets', 
              normalBalance: 'debit', 
              parentId: '1003',
              isActive: true, 
              balance: 180000, 
              level: 1 
            },
            { 
              id: '1003-003', 
              code: '1003-003', 
              name: 'Accumulated Depreciation - Equipment', 
              classification: 'assets', 
              normalBalance: 'credit', 
              parentId: '1003',
              isActive: true, 
              balance: -15000, 
              level: 1,
              description: 'Contra asset account for equipment depreciation'
            },
            { 
              id: '1003-004', 
              code: '1003-004', 
              name: 'Accumulated Depreciation - Vehicles', 
              classification: 'assets', 
              normalBalance: 'credit', 
              parentId: '1003',
              isActive: true, 
              balance: -7000, 
              level: 1,
              description: 'Contra asset account for vehicle depreciation'
            }
          ]
        }
      ]
    },
    {
      id: '2',
      name: 'Liabilities',
      classification: 'liabilities',
      normalBalance: 'credit',
      expanded: true,
      icon: CreditCard,
      color: 'text-red-600',
      accounts: [
        { 
          id: '2001', 
          code: '2001', 
          name: 'Accounts Payable', 
          classification: 'liabilities', 
          normalBalance: 'credit', 
          isActive: true, 
          balance: 45000, 
          level: 0 
        },
        { 
          id: '2002', 
          code: '2002', 
          name: 'Notes Payable', 
          classification: 'liabilities', 
          normalBalance: 'credit', 
          isActive: true, 
          balance: 120000, 
          level: 0 
        }
      ]
    },
    {
      id: '3',
      name: 'Equity',
      classification: 'equity',
      normalBalance: 'credit',
      expanded: false,
      icon: DollarSign,
      color: 'text-green-600',
      accounts: [
        { 
          id: '3001', 
          code: '3001', 
          name: 'Owner\'s Capital', 
          classification: 'equity', 
          normalBalance: 'credit', 
          isActive: true, 
          balance: 300000, 
          level: 0 
        },
        { 
          id: '3002', 
          code: '3002', 
          name: 'Retained Earnings', 
          classification: 'equity', 
          normalBalance: 'credit', 
          isActive: true, 
          balance: 75000, 
          level: 0 
        }
      ]
    },
    {
      id: '4',
      name: 'Revenues',
      classification: 'revenues',
      normalBalance: 'credit',
      expanded: false,
      icon: TrendingUp,
      color: 'text-green-500',
      accounts: [
        { 
          id: '4001', 
          code: '4001', 
          name: 'Construction Revenue', 
          classification: 'revenues', 
          normalBalance: 'credit', 
          isActive: true, 
          balance: 850000, 
          level: 0 
        },
        { 
          id: '4002', 
          code: '4002', 
          name: 'Service Revenue', 
          classification: 'revenues', 
          normalBalance: 'credit', 
          isActive: true, 
          balance: 125000, 
          level: 0 
        }
      ]
    },
    {
      id: '5',
      name: 'Expenses',
      classification: 'expenses',
      normalBalance: 'debit',
      expanded: false,
      icon: TrendingDown,
      color: 'text-orange-600',
      accounts: [
        { 
          id: '5001', 
          code: '5001', 
          name: 'Materials Expense', 
          classification: 'expenses', 
          normalBalance: 'debit', 
          isActive: true, 
          balance: 320000, 
          level: 0 
        },
        { 
          id: '5002', 
          code: '5002', 
          name: 'Labor Expense', 
          classification: 'expenses', 
          normalBalance: 'debit', 
          isActive: true, 
          balance: 280000, 
          level: 0 
        },
        { 
          id: '5003', 
          code: '5003', 
          name: 'Depreciation Expense', 
          classification: 'expenses', 
          normalBalance: 'debit', 
          isActive: true, 
          balance: 22000, 
          level: 0,
          subAccounts: [
            { 
              id: '5003-001', 
              code: '5003-001', 
              name: 'Depreciation Expense - Equipment', 
              classification: 'expenses', 
              normalBalance: 'debit', 
              parentId: '5003',
              isActive: true, 
              balance: 15000, 
              level: 1 
            },
            { 
              id: '5003-002', 
              code: '5003-002', 
              name: 'Depreciation Expense - Vehicles', 
              classification: 'expenses', 
              normalBalance: 'debit', 
              parentId: '5003',
              isActive: true, 
              balance: 7000, 
              level: 1 
            }
          ]
        }
      ]
    }
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isStatementModalOpen, setIsStatementModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedParentAccount, setSelectedParentAccount] = useState<Account | null>(null);

  const toggleCategory = (categoryId: string) => {
    setCategories(categories.map(cat => 
      cat.id === categoryId ? { ...cat, expanded: !cat.expanded } : cat
    ));
  };

  const openAddAccountModal = (categoryId: string, parentAccount?: Account) => {
    const category = categories.find(cat => cat.id === categoryId);
    if (category) {
      setSelectedCategory(category.classification);
      setSelectedParentAccount(parentAccount || null);
      setEditingAccount(null);
      setIsModalOpen(true);
    }
  };

  const openEditAccountModal = (account: Account) => {
    setEditingAccount(account);
    setSelectedCategory(account.classification);
    setSelectedParentAccount(null);
    setIsModalOpen(true);
  };

  const openAccountStatement = (account: Account) => {
    setSelectedAccount(account);
    setIsStatementModalOpen(true);
  };

  const handleAccountSubmit = (accountData: Omit<Account, 'id' | 'subAccounts' | 'level'>) => {
    if (editingAccount) {
      // Update existing account
      setCategories(categories.map(cat => ({
        ...cat,
        accounts: updateAccountInTree(cat.accounts, editingAccount.id, {
          ...accountData,
          id: editingAccount.id,
          level: editingAccount.level,
          subAccounts: editingAccount.subAccounts
        })
      })));
    } else {
      // Add new account
      const newAccount: Account = {
        ...accountData,
        id: Date.now().toString(),
        level: selectedParentAccount ? selectedParentAccount.level + 1 : 0,
        parentId: selectedParentAccount?.id
      };

      if (selectedParentAccount) {
        // Add as sub-account
        setCategories(categories.map(cat => ({
          ...cat,
          accounts: addSubAccount(cat.accounts, selectedParentAccount.id, newAccount)
        })));
      } else {
        // Add as main account
        setCategories(categories.map(cat => 
          cat.classification === selectedCategory 
            ? { ...cat, accounts: [...cat.accounts, newAccount] }
            : cat
        ));
      }
    }
    setIsModalOpen(false);
    setEditingAccount(null);
    setSelectedParentAccount(null);
  };

  const updateAccountInTree = (accounts: Account[], accountId: string, updatedAccount: Account): Account[] => {
    return accounts.map(account => {
      if (account.id === accountId) {
        return updatedAccount;
      }
      if (account.subAccounts) {
        return {
          ...account,
          subAccounts: updateAccountInTree(account.subAccounts, accountId, updatedAccount)
        };
      }
      return account;
    });
  };

  const addSubAccount = (accounts: Account[], parentId: string, newAccount: Account): Account[] => {
    return accounts.map(account => {
      if (account.id === parentId) {
        return {
          ...account,
          subAccounts: [...(account.subAccounts || []), newAccount]
        };
      }
      if (account.subAccounts) {
        return {
          ...account,
          subAccounts: addSubAccount(account.subAccounts, parentId, newAccount)
        };
      }
      return account;
    });
  };

  const deleteAccount = (accountId: string) => {
    if (confirm('Are you sure you want to delete this account?')) {
      setCategories(categories.map(cat => ({
        ...cat,
        accounts: removeAccountFromTree(cat.accounts, accountId)
      })));
    }
  };

  const removeAccountFromTree = (accounts: Account[], accountId: string): Account[] => {
    return accounts.filter(account => {
      if (account.id === accountId) {
        return false;
      }
      if (account.subAccounts) {
        account.subAccounts = removeAccountFromTree(account.subAccounts, accountId);
      }
      return true;
    });
  };

  const formatBalance = (balance: number, normalBalance: 'debit' | 'credit') => {
    const formattedAmount = Math.abs(balance).toLocaleString();
    return balance >= 0 ? `$${formattedAmount}` : `($${formattedAmount})`;
  };

  const getTotalByClassification = (classification: string) => {
    const category = categories.find(cat => cat.classification === classification);
    if (!category) return 0;
    
    const calculateTotal = (accounts: Account[]): number => {
      return accounts.reduce((sum, acc) => {
        let total = sum + acc.balance;
        if (acc.subAccounts) {
          total += calculateTotal(acc.subAccounts);
        }
        return total;
      }, 0);
    };
    
    return calculateTotal(category.accounts);
  };

  const renderAccount = (account: Account, categoryColor: string, level: number = 0) => {
    const indentClass = level > 0 ? `ml-${level * 6}` : '';
    const isContraAccount = account.normalBalance !== categories.find(cat => cat.classification === account.classification)?.normalBalance;
    
    return (
      <div key={account.id}>
        <div className={`flex items-center justify-between p-3 bg-white border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors ${indentClass}`}>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <span className="text-sm font-mono text-gray-500 bg-gray-100 px-2 py-1 rounded">
                  {account.code}
                </span>
                <span className={`font-medium text-gray-900 ${level > 0 ? 'text-sm' : ''}`}>
                  {account.name}
                </span>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  account.normalBalance === 'debit' 
                    ? 'bg-blue-100 text-blue-700' 
                    : 'bg-green-100 text-green-700'
                }`}>
                  {account.normalBalance}
                </span>
                {isContraAccount && (
                  <span className="text-xs px-2 py-1 rounded-full bg-orange-100 text-orange-700">
                    Contra
                  </span>
                )}
                {!account.isActive && (
                  <span className="text-xs px-2 py-1 rounded-full bg-red-100 text-red-700">
                    Inactive
                  </span>
                )}
              </div>
              <div className="flex items-center space-x-4">
                <span className={`font-semibold ${categoryColor}`}>
                  {formatBalance(account.balance, account.normalBalance)}
                </span>
                <div className="flex space-x-1">
                  <button
                    onClick={() => openAccountStatement(account)}
                    className="p-1 hover:bg-gray-200 rounded transition-colors"
                    title="View Statement"
                  >
                    <FileText className="h-3 w-3 text-purple-600" />
                  </button>
                  <button
                    onClick={() => openAddAccountModal(categories.find(cat => cat.classification === account.classification)?.id || '', account)}
                    className="p-1 hover:bg-gray-200 rounded transition-colors"
                    title="Add Sub-Account"
                  >
                    <Plus className="h-3 w-3 text-green-600" />
                  </button>
                  <button
                    onClick={() => openEditAccountModal(account)}
                    className="p-1 hover:bg-gray-200 rounded transition-colors"
                    title="Edit"
                  >
                    <Edit className="h-3 w-3 text-blue-600" />
                  </button>
                  <button
                    onClick={() => deleteAccount(account.id)}
                    className="p-1 hover:bg-gray-200 rounded transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="h-3 w-3 text-red-600" />
                  </button>
                </div>
              </div>
            </div>
            {account.description && (
              <p className="text-sm text-gray-500 mt-1 ml-16">{account.description}</p>
            )}
          </div>
        </div>
        
        {/* Render sub-accounts */}
        {account.subAccounts && account.subAccounts.length > 0 && (
          <div className="mt-2 space-y-1">
            {account.subAccounts.map(subAccount => 
              renderAccount(subAccount, categoryColor, level + 1)
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Enhanced Chart of Accounts</h3>
          <p className="text-gray-500">Manage your accounting structure with sub-accounts and depreciation</p>
        </div>
      </div>

      {/* Account Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        {categories.map((category) => {
          const Icon = category.icon;
          const total = getTotalByClassification(category.classification);
          return (
            <div key={category.id} className="bg-gray-50 p-4 rounded-lg border">
              <div className="flex items-center justify-between mb-2">
                <Icon className={`h-5 w-5 ${category.color}`} />
                <span className="text-xs font-medium text-gray-500 uppercase">
                  {category.normalBalance}
                </span>
              </div>
              <h4 className="font-medium text-gray-900">{category.name}</h4>
              <p className={`text-lg font-bold ${category.color}`}>
                {formatBalance(total, category.normalBalance)}
              </p>
              <p className="text-xs text-gray-500">
                {category.accounts.reduce((count, acc) => count + 1 + (acc.subAccounts?.length || 0), 0)} accounts
              </p>
            </div>
          );
        })}
      </div>

      {/* Account Tree */}
      <div className="space-y-2">
        {categories.map((category) => {
          const Icon = category.icon;
          return (
            <div key={category.id} className="border border-gray-200 rounded-lg">
              <div className="flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 cursor-pointer">
                <div 
                  className="flex items-center space-x-3 flex-1"
                  onClick={() => toggleCategory(category.id)}
                >
                  {category.expanded ? (
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-gray-500" />
                  )}
                  <Icon className={`h-5 w-5 ${category.color}`} />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-gray-900">{category.name}</span>
                      <div className="flex items-center space-x-4">
                        <span className="text-sm text-gray-500">
                          Normal Balance: <span className="font-medium">{category.normalBalance}</span>
                        </span>
                        <span className={`text-lg font-bold ${category.color}`}>
                          {formatBalance(getTotalByClassification(category.classification), category.normalBalance)}
                        </span>
                      </div>
                    </div>
                    <span className="text-sm text-gray-500">
                      ({category.accounts.reduce((count, acc) => count + 1 + (acc.subAccounts?.length || 0), 0)} accounts)
                    </span>
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    openAddAccountModal(category.id);
                  }}
                  className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  <Plus className="h-4 w-4 text-gray-600" />
                </button>
              </div>

              {category.expanded && (
                <div className="p-4 space-y-2">
                  {category.accounts.length === 0 ? (
                    <p className="text-gray-500 text-sm italic">No accounts in this classification</p>
                  ) : (
                    <div className="space-y-1">
                      {category.accounts.map(account => 
                        renderAccount(account, category.color)
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Account Form Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingAccount(null);
          setSelectedParentAccount(null);
        }}
        title={editingAccount ? 'Edit Account' : selectedParentAccount ? `Add Sub-Account to ${selectedParentAccount.name}` : 'Add New Account'}
        size="lg"
      >
        <AccountForm
          account={editingAccount || undefined}
          parentAccount={selectedParentAccount || undefined}
          defaultClassification={selectedCategory as Account['classification']}
          onSubmit={handleAccountSubmit}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingAccount(null);
            setSelectedParentAccount(null);
          }}
        />
      </Modal>

      {/* Account Statement Modal */}
      {selectedAccount && (
        <AccountStatementModal
          isOpen={isStatementModalOpen}
          onClose={() => {
            setIsStatementModalOpen(false);
            setSelectedAccount(null);
          }}
          account={selectedAccount}
        />
      )}
    </div>
  );
};

export default EnhancedAccountTree;