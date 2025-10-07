import React, { useState } from 'react';
import { Calendar, Filter, Download, FileText, Search, User, Building2, FolderOpen } from 'lucide-react';
import Modal from '../Common/Modal';
import { Account, AccountTransaction, AccountStatement } from '../../types';
import { mockProjects, mockClients, mockContractors } from '../../data/mockData';

interface AccountStatementModalProps {
  isOpen: boolean;
  onClose: () => void;
  account: Account;
}

const AccountStatementModal: React.FC<AccountStatementModalProps> = ({
  isOpen,
  onClose,
  account
}) => {
  const [dateFrom, setDateFrom] = useState('2024-01-01');
  const [dateTo, setDateTo] = useState('2024-12-31');
  const [selectedProject, setSelectedProject] = useState('All');
  const [selectedClient, setSelectedClient] = useState('All');
  const [transactionType, setTransactionType] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  // Mock transaction data - in real app, this would be fetched based on account
  const mockTransactions: AccountTransaction[] = [
    {
      id: '1',
      accountId: account.id,
      date: '2024-02-15',
      description: 'Steel beams purchase',
      reference: 'INV-001',
      debitAmount: account.normalBalance === 'debit' ? 125000 : 0,
      creditAmount: account.normalBalance === 'credit' ? 125000 : 0,
      balance: 125000,
      projectId: '1',
      projectName: 'Downtown Office Complex',
      clientId: '1',
      clientName: 'Metropolitan Corp'
    },
    {
      id: '2',
      accountId: account.id,
      date: '2024-02-20',
      description: 'Payment received from client',
      reference: 'PAY-001',
      debitAmount: account.normalBalance === 'debit' ? 0 : 50000,
      creditAmount: account.normalBalance === 'credit' ? 0 : 50000,
      balance: account.normalBalance === 'debit' ? 75000 : 175000,
      projectId: '1',
      projectName: 'Downtown Office Complex',
      clientId: '1',
      clientName: 'Metropolitan Corp'
    },
    {
      id: '3',
      accountId: account.id,
      date: '2024-03-01',
      description: 'Equipment depreciation',
      reference: 'DEP-001',
      debitAmount: account.normalBalance === 'debit' ? 15000 : 0,
      creditAmount: account.normalBalance === 'credit' ? 15000 : 0,
      balance: account.normalBalance === 'debit' ? 90000 : 160000,
      projectId: '2',
      projectName: 'Residential Plaza'
    },
    {
      id: '4',
      accountId: account.id,
      date: '2024-03-10',
      description: 'Contractor payment',
      reference: 'PAY-002',
      debitAmount: account.normalBalance === 'debit' ? 0 : 35000,
      creditAmount: account.normalBalance === 'credit' ? 0 : 35000,
      balance: account.normalBalance === 'debit' ? 125000 : 125000,
      contractorId: '1',
      contractorName: 'Elite Construction Co',
      projectId: '1',
      projectName: 'Downtown Office Complex'
    }
  ];

  const statement: AccountStatement = {
    accountId: account.id,
    accountName: account.name,
    accountCode: account.code,
    transactions: mockTransactions,
    openingBalance: 0,
    closingBalance: account.balance,
    totalDebits: mockTransactions.reduce((sum, t) => sum + t.debitAmount, 0),
    totalCredits: mockTransactions.reduce((sum, t) => sum + t.creditAmount, 0),
    dateFrom,
    dateTo
  };

  const filteredTransactions = statement.transactions.filter(transaction => {
    const transactionDate = new Date(transaction.date);
    const fromDate = new Date(dateFrom);
    const toDate = new Date(dateTo);
    
    const dateMatch = transactionDate >= fromDate && transactionDate <= toDate;
    const projectMatch = selectedProject === 'All' || transaction.projectId === selectedProject;
    const clientMatch = selectedClient === 'All' || transaction.clientId === selectedClient;
    const typeMatch = transactionType === 'All' || 
      (transactionType === 'Debit' && transaction.debitAmount > 0) ||
      (transactionType === 'Credit' && transaction.creditAmount > 0);
    const searchMatch = searchTerm === '' || 
      transaction.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.reference.toLowerCase().includes(searchTerm.toLowerCase());
    
    return dateMatch && projectMatch && clientMatch && typeMatch && searchMatch;
  });

  const projects = ['All', ...mockProjects.map(p => ({ id: p.id, name: p.name }))];
  const clients = ['All', ...mockClients.map(c => ({ id: c.id, name: c.name }))];

  const exportStatement = () => {
    // In real app, this would generate and download a PDF
    const printContent = document.getElementById('statement-content');
    if (printContent) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Account Statement - ${account.name}</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                th { background-color: #f2f2f2; }
                .header { text-align: center; margin-bottom: 20px; }
                .summary { margin: 20px 0; }
                .summary div { margin: 5px 0; }
              </style>
            </head>
            <body>
              ${printContent.innerHTML}
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.print();
      }
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Account Statement - ${account.name} (${account.code})`}
      size="xl"
    >
      <div id="statement-content" className="space-y-6">
        {/* Statement Header */}
        <div className="bg-gray-50 p-6 rounded-lg">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-xl font-bold text-gray-900">{account.name}</h3>
              <p className="text-gray-600">Account Code: {account.code}</p>
              <p className="text-sm text-gray-500">Classification: {account.classification}</p>
              <p className="text-sm text-gray-500">Normal Balance: {account.normalBalance}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Statement Period</p>
              <p className="font-semibold">{dateFrom} to {dateTo}</p>
              <p className="text-sm text-gray-500 mt-2">Current Balance</p>
              <p className="text-xl font-bold text-blue-600">${account.balance.toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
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
              <label className="block text-sm font-medium text-gray-700 mb-1">Transaction Type</label>
              <select
                value={transactionType}
                onChange={(e) => setTransactionType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="All">All Transactions</option>
                <option value="Debit">Debit Only</option>
                <option value="Credit">Credit Only</option>
              </select>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Project</label>
              <select
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {projects.map(project => (
                  <option key={typeof project === 'string' ? project : project.id} 
                          value={typeof project === 'string' ? project : project.id}>
                    {typeof project === 'string' ? project : project.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Client</label>
              <select
                value={selectedClient}
                onChange={(e) => setSelectedClient(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {clients.map(client => (
                  <option key={typeof client === 'string' ? client : client.id} 
                          value={typeof client === 'string' ? client : client.id}>
                    {typeof client === 'string' ? client : client.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
              <div className="relative">
                <Search className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search transactions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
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
            <h4 className="font-semibold text-gray-900">Transaction History ({filteredTransactions.length} transactions)</h4>
            <button
              onClick={exportStatement}
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg text-sm flex items-center space-x-1"
            >
              <Download className="h-3 w-3" />
              <span>Print Statement</span>
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reference</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Project/Client</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Debit</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Credit</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Balance</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredTransactions.map((transaction) => (
                  <tr key={transaction.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 text-gray-400 mr-1" />
                        {new Date(transaction.date).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {transaction.description}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {transaction.reference}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <div className="space-y-1">
                        {transaction.projectName && (
                          <div className="flex items-center">
                            <FolderOpen className="h-3 w-3 text-blue-500 mr-1" />
                            <span>{transaction.projectName}</span>
                          </div>
                        )}
                        {transaction.clientName && (
                          <div className="flex items-center">
                            <User className="h-3 w-3 text-green-500 mr-1" />
                            <span>{transaction.clientName}</span>
                          </div>
                        )}
                        {transaction.contractorName && (
                          <div className="flex items-center">
                            <Building2 className="h-3 w-3 text-purple-500 mr-1" />
                            <span>{transaction.contractorName}</span>
                          </div>
                        )}
                      </div>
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
    </Modal>
  );
};

export default AccountStatementModal;