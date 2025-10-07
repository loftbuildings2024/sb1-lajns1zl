import React, { useState } from 'react';
import { Calendar, Filter, Download, FileText } from 'lucide-react';
import { AccountStatement as AccountStatementType, AccountTransaction } from '../../types';

interface AccountStatementProps {
  accountId: string;
  accountName: string;
  accountNumber: string;
  entityType: 'client' | 'supplier' | 'contractor' | 'employee';
  onClose: () => void;
}

const AccountStatement: React.FC<AccountStatementProps> = ({
  accountId,
  accountName,
  accountNumber,
  entityType,
  onClose
}) => {
  const [dateFrom, setDateFrom] = useState('2024-01-01');
  const [dateTo, setDateTo] = useState('2024-12-31');
  const [selectedProject, setSelectedProject] = useState('All');

  // Mock data - in real app, this would be fetched based on accountId
  const mockTransactions: AccountTransaction[] = [
    {
      id: '1',
      date: '2024-02-15',
      description: 'Steel beams purchase',
      reference: 'INV-001',
      debitAmount: 0,
      creditAmount: 125000,
      balance: 125000,
      projectId: '1',
      projectName: 'Downtown Office Complex'
    },
    {
      id: '2',
      date: '2024-02-20',
      description: 'Payment received',
      reference: 'PAY-001',
      debitAmount: 50000,
      creditAmount: 0,
      balance: 75000,
      projectId: '1',
      projectName: 'Downtown Office Complex'
    },
    {
      id: '3',
      date: '2024-03-01',
      description: 'Additional materials',
      reference: 'INV-002',
      debitAmount: 0,
      creditAmount: 35000,
      balance: 110000,
      projectId: '2',
      projectName: 'Residential Plaza'
    }
  ];

  const statement: AccountStatementType = {
    accountId,
    accountName,
    transactions: mockTransactions,
    openingBalance: 0,
    closingBalance: 110000,
    totalDebits: 50000,
    totalCredits: 160000
  };

  const filteredTransactions = statement.transactions.filter(transaction => {
    const transactionDate = new Date(transaction.date);
    const fromDate = new Date(dateFrom);
    const toDate = new Date(dateTo);
    
    const dateMatch = transactionDate >= fromDate && transactionDate <= toDate;
    const projectMatch = selectedProject === 'All' || transaction.projectId === selectedProject;
    
    return dateMatch && projectMatch;
  });

  const projects = ['All', ...new Set(statement.transactions.map(t => t.projectName).filter(Boolean))];

  const exportStatement = () => {
    // In real app, this would generate and download a PDF
    alert('Statement export functionality would be implemented here');
  };

  return (
    <div className="space-y-6">
      {/* Statement Header */}
      <div className="bg-gray-50 p-6 rounded-lg">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-xl font-bold text-gray-900">{accountName}</h3>
            <p className="text-gray-600">{entityType.charAt(0).toUpperCase() + entityType.slice(1)} #{accountNumber}</p>
            <p className="text-sm text-gray-500">Account ID: {accountId}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600">Statement Period</p>
            <p className="font-semibold">{dateFrom} to {dateTo}</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Project</label>
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {projects.map(project => (
                <option key={project} value={project}>{project}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg">
          <p className="text-sm font-medium text-blue-600">Opening Balance</p>
          <p className="text-xl font-bold text-blue-700">${statement.openingBalance.toLocaleString()}</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <p className="text-sm font-medium text-green-600">Total Debits</p>
          <p className="text-xl font-bold text-green-700">${statement.totalDebits.toLocaleString()}</p>
        </div>
        <div className="bg-red-50 p-4 rounded-lg">
          <p className="text-sm font-medium text-red-600">Total Credits</p>
          <p className="text-xl font-bold text-red-700">${statement.totalCredits.toLocaleString()}</p>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg">
          <p className="text-sm font-medium text-purple-600">Closing Balance</p>
          <p className="text-xl font-bold text-purple-700">${statement.closingBalance.toLocaleString()}</p>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h4 className="font-semibold text-gray-900">Transaction History</h4>
          <button
            onClick={exportStatement}
            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg text-sm flex items-center space-x-1"
          >
            <Download className="h-3 w-3" />
            <span>Export</span>
          </button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reference</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Project</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Debit</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Credit</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Balance</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredTransactions.map((transaction) => (
                <tr key={transaction.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(transaction.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {transaction.description}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {transaction.reference}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {transaction.projectName || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-blue-600">
                    {transaction.debitAmount > 0 ? `$${transaction.debitAmount.toLocaleString()}` : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-red-600">
                    {transaction.creditAmount > 0 ? `$${transaction.creditAmount.toLocaleString()}` : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-gray-900">
                    ${transaction.balance.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AccountStatement;