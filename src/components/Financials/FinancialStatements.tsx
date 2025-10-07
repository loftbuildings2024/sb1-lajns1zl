import React, { useState } from 'react';
import { FileText, Download, Calendar, TrendingUp, TrendingDown, DollarSign, Building } from 'lucide-react';
import { TrialBalance, IncomeStatement, BalanceSheet } from '../../types';

const FinancialStatements: React.FC = () => {
  const [activeStatement, setActiveStatement] = useState('trial-balance');
  const [dateFrom, setDateFrom] = useState('2024-01-01');
  const [dateTo, setDateTo] = useState('2024-12-31');
  const [asOfDate, setAsOfDate] = useState('2024-12-31');

  // Mock data - in real app, this would be calculated from actual transactions
  const mockTrialBalance: TrialBalance = {
    accounts: [
      { accountId: '1001', accountCode: '1001', accountName: 'Cash', debitBalance: 125000, creditBalance: 0, level: 0 },
      { accountId: '1002', accountCode: '1002', accountName: 'Accounts Receivable', debitBalance: 85000, creditBalance: 0, level: 0 },
      { accountId: '1003', accountCode: '1003', accountName: 'Equipment', debitBalance: 250000, creditBalance: 0, level: 0 },
      { accountId: '1003-003', accountCode: '1003-003', accountName: 'Accumulated Depreciation - Equipment', debitBalance: 0, creditBalance: 15000, level: 1, parentId: '1003' },
      { accountId: '1004', accountCode: '1004', accountName: 'Vehicles', debitBalance: 180000, creditBalance: 0, level: 0 },
      { accountId: '1003-004', accountCode: '1003-004', accountName: 'Accumulated Depreciation - Vehicles', debitBalance: 0, creditBalance: 7000, level: 1, parentId: '1004' },
      { accountId: '2001', accountCode: '2001', accountName: 'Accounts Payable', debitBalance: 0, creditBalance: 45000, level: 0 },
      { accountId: '2002', accountCode: '2002', accountName: 'Notes Payable', debitBalance: 0, creditBalance: 120000, level: 0 },
      { accountId: '3001', accountCode: '3001', accountName: 'Owner\'s Capital', debitBalance: 0, creditBalance: 300000, level: 0 },
      { accountId: '3002', accountCode: '3002', accountName: 'Retained Earnings', debitBalance: 0, creditBalance: 75000, level: 0 },
      { accountId: '4001', accountCode: '4001', accountName: 'Construction Revenue', debitBalance: 0, creditBalance: 850000, level: 0 },
      { accountId: '4002', accountCode: '4002', accountName: 'Service Revenue', debitBalance: 0, creditBalance: 125000, level: 0 },
      { accountId: '5001', accountCode: '5001', accountName: 'Materials Expense', debitBalance: 320000, creditBalance: 0, level: 0 },
      { accountId: '5002', accountCode: '5002', accountName: 'Labor Expense', debitBalance: 280000, creditBalance: 0, level: 0 },
      { accountId: '5003-001', accountCode: '5003-001', accountName: 'Depreciation Expense - Equipment', debitBalance: 15000, creditBalance: 0, level: 1 },
      { accountId: '5003-002', accountCode: '5003-002', accountName: 'Depreciation Expense - Vehicles', debitBalance: 7000, creditBalance: 0, level: 1 }
    ],
    totalDebits: 1262000,
    totalCredits: 1262000,
    isBalanced: true,
    asOfDate
  };

  const mockIncomeStatement: IncomeStatement = {
    revenues: [
      { accountId: '4001', accountCode: '4001', accountName: 'Construction Revenue', amount: 850000, level: 0 },
      { accountId: '4002', accountCode: '4002', accountName: 'Service Revenue', amount: 125000, level: 0 }
    ],
    expenses: [
      { accountId: '5001', accountCode: '5001', accountName: 'Materials Expense', amount: 320000, level: 0 },
      { accountId: '5002', accountCode: '5002', accountName: 'Labor Expense', amount: 280000, level: 0 },
      { accountId: '5003', accountCode: '5003', accountName: 'Depreciation Expense', amount: 22000, level: 0 },
      { accountId: '5003-001', accountCode: '5003-001', accountName: 'Depreciation Expense - Equipment', amount: 15000, level: 1, parentId: '5003' },
      { accountId: '5003-002', accountCode: '5003-002', accountName: 'Depreciation Expense - Vehicles', amount: 7000, level: 1, parentId: '5003' }
    ],
    totalRevenues: 975000,
    totalExpenses: 622000,
    netIncome: 353000,
    period: `${dateFrom} to ${dateTo}`,
    dateFrom,
    dateTo
  };

  const mockBalanceSheet: BalanceSheet = {
    assets: {
      items: [
        { accountId: '1001', accountCode: '1001', accountName: 'Cash', amount: 125000, level: 0 },
        { accountId: '1002', accountCode: '1002', accountName: 'Accounts Receivable', amount: 85000, level: 0 },
        { accountId: '1003', accountCode: '1003', accountName: 'Fixed Assets (Net)', amount: 408000, level: 0 },
        { accountId: '1003-001', accountCode: '1003-001', accountName: 'Equipment', amount: 250000, level: 1, parentId: '1003' },
        { accountId: '1003-002', accountCode: '1003-002', accountName: 'Vehicles', amount: 180000, level: 1, parentId: '1003' },
        { accountId: '1003-003', accountCode: '1003-003', accountName: 'Less: Accumulated Depreciation', amount: -22000, level: 1, parentId: '1003' }
      ],
      total: 618000
    },
    liabilities: {
      items: [
        { accountId: '2001', accountCode: '2001', accountName: 'Accounts Payable', amount: 45000, level: 0 },
        { accountId: '2002', accountCode: '2002', accountName: 'Notes Payable', amount: 120000, level: 0 }
      ],
      total: 165000
    },
    equity: {
      items: [
        { accountId: '3001', accountCode: '3001', accountName: 'Owner\'s Capital', amount: 300000, level: 0 },
        { accountId: '3002', accountCode: '3002', accountName: 'Retained Earnings', amount: 75000, level: 0 },
        { accountId: '3003', accountCode: '3003', accountName: 'Current Year Earnings', amount: 78000, level: 0 }
      ],
      total: 453000
    },
    totalAssets: 618000,
    totalLiabilities: 165000,
    totalEquity: 453000,
    isBalanced: true,
    asOfDate
  };

  const statements = [
    { id: 'trial-balance', name: 'Trial Balance', icon: Building },
    { id: 'income-statement', name: 'Income Statement', icon: TrendingUp },
    { id: 'balance-sheet', name: 'Balance Sheet', icon: DollarSign }
  ];

  const exportStatement = () => {
    const printContent = document.getElementById('statement-content');
    if (printContent) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>${statements.find(s => s.id === activeStatement)?.name}</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                th { background-color: #f2f2f2; }
                .header { text-align: center; margin-bottom: 20px; }
                .summary { margin: 20px 0; }
                .total-row { font-weight: bold; border-top: 2px solid #333; }
                .indent-1 { padding-left: 20px; }
                .indent-2 { padding-left: 40px; }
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

  const renderTrialBalance = () => (
    <div className="space-y-6">
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h3 className="text-lg font-semibold text-gray-900">Trial Balance</h3>
          <p className="text-sm text-gray-600">As of {asOfDate}</p>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Account Code</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Account Name</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Debit</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Credit</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {mockTrialBalance.accounts.map((account) => (
                <tr key={account.accountId} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                    {account.accountCode}
                  </td>
                  <td className={`px-6 py-4 text-sm text-gray-900 ${account.level > 0 ? `pl-${6 + account.level * 4}` : ''}`}>
                    {account.accountName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-blue-600">
                    {account.debitBalance > 0 ? `$${account.debitBalance.toLocaleString()}` : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-green-600">
                    {account.creditBalance > 0 ? `$${account.creditBalance.toLocaleString()}` : '-'}
                  </td>
                </tr>
              ))}
              <tr className="bg-gray-100 font-bold">
                <td className="px-6 py-4 text-sm text-gray-900" colSpan={2}>TOTALS</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-bold text-blue-600">
                  ${mockTrialBalance.totalDebits.toLocaleString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-bold text-green-600">
                  ${mockTrialBalance.totalCredits.toLocaleString()}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Balance Check:</span>
            <span className={`font-semibold ${mockTrialBalance.isBalanced ? 'text-green-600' : 'text-red-600'}`}>
              {mockTrialBalance.isBalanced ? '✓ Balanced' : '✗ Unbalanced'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderIncomeStatement = () => (
    <div className="space-y-6">
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h3 className="text-lg font-semibold text-gray-900">Income Statement</h3>
          <p className="text-sm text-gray-600">For the period {mockIncomeStatement.period}</p>
        </div>
        
        <div className="p-6 space-y-6">
          {/* Revenues */}
          <div>
            <h4 className="text-md font-semibold text-gray-900 mb-3">REVENUES</h4>
            <div className="space-y-2">
              {mockIncomeStatement.revenues.map((revenue) => (
                <div key={revenue.accountId} className={`flex justify-between items-center ${revenue.level > 0 ? `ml-${revenue.level * 4}` : ''}`}>
                  <span className="text-sm text-gray-900">{revenue.accountName}</span>
                  <span className="text-sm font-medium text-green-600">${revenue.amount.toLocaleString()}</span>
                </div>
              ))}
              <div className="flex justify-between items-center pt-2 border-t border-gray-200 font-semibold">
                <span className="text-gray-900">Total Revenues</span>
                <span className="text-green-600">${mockIncomeStatement.totalRevenues.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Expenses */}
          <div>
            <h4 className="text-md font-semibold text-gray-900 mb-3">EXPENSES</h4>
            <div className="space-y-2">
              {mockIncomeStatement.expenses.map((expense) => (
                <div key={expense.accountId} className={`flex justify-between items-center ${expense.level > 0 ? `ml-${expense.level * 4}` : ''}`}>
                  <span className="text-sm text-gray-900">{expense.accountName}</span>
                  <span className="text-sm font-medium text-red-600">${expense.amount.toLocaleString()}</span>
                </div>
              ))}
              <div className="flex justify-between items-center pt-2 border-t border-gray-200 font-semibold">
                <span className="text-gray-900">Total Expenses</span>
                <span className="text-red-600">${mockIncomeStatement.totalExpenses.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Net Income */}
          <div className="border-t-2 border-gray-300 pt-4">
            <div className="flex justify-between items-center">
              <span className="text-lg font-bold text-gray-900">NET INCOME</span>
              <span className={`text-lg font-bold ${mockIncomeStatement.netIncome >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${mockIncomeStatement.netIncome.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderBalanceSheet = () => (
    <div className="space-y-6">
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h3 className="text-lg font-semibold text-gray-900">Balance Sheet</h3>
          <p className="text-sm text-gray-600">As of {mockBalanceSheet.asOfDate}</p>
        </div>
        
        <div className="p-6 space-y-6">
          {/* Assets */}
          <div>
            <h4 className="text-md font-semibold text-gray-900 mb-3">ASSETS</h4>
            <div className="space-y-2">
              {mockBalanceSheet.assets.items.map((asset) => (
                <div key={asset.accountId} className={`flex justify-between items-center ${asset.level > 0 ? `ml-${asset.level * 4}` : ''}`}>
                  <span className="text-sm text-gray-900">{asset.accountName}</span>
                  <span className={`text-sm font-medium ${asset.amount >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                    {asset.amount >= 0 ? '$' : '($'}{Math.abs(asset.amount).toLocaleString()}{asset.amount < 0 ? ')' : ''}
                  </span>
                </div>
              ))}
              <div className="flex justify-between items-center pt-2 border-t border-gray-200 font-semibold">
                <span className="text-gray-900">Total Assets</span>
                <span className="text-blue-600">${mockBalanceSheet.totalAssets.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Liabilities */}
          <div>
            <h4 className="text-md font-semibold text-gray-900 mb-3">LIABILITIES</h4>
            <div className="space-y-2">
              {mockBalanceSheet.liabilities.items.map((liability) => (
                <div key={liability.accountId} className={`flex justify-between items-center ${liability.level > 0 ? `ml-${liability.level * 4}` : ''}`}>
                  <span className="text-sm text-gray-900">{liability.accountName}</span>
                  <span className="text-sm font-medium text-red-600">${liability.amount.toLocaleString()}</span>
                </div>
              ))}
              <div className="flex justify-between items-center pt-2 border-t border-gray-200 font-semibold">
                <span className="text-gray-900">Total Liabilities</span>
                <span className="text-red-600">${mockBalanceSheet.totalLiabilities.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Equity */}
          <div>
            <h4 className="text-md font-semibold text-gray-900 mb-3">EQUITY</h4>
            <div className="space-y-2">
              {mockBalanceSheet.equity.items.map((equity) => (
                <div key={equity.accountId} className={`flex justify-between items-center ${equity.level > 0 ? `ml-${equity.level * 4}` : ''}`}>
                  <span className="text-sm text-gray-900">{equity.accountName}</span>
                  <span className="text-sm font-medium text-green-600">${equity.amount.toLocaleString()}</span>
                </div>
              ))}
              <div className="flex justify-between items-center pt-2 border-t border-gray-200 font-semibold">
                <span className="text-gray-900">Total Equity</span>
                <span className="text-green-600">${mockBalanceSheet.totalEquity.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Total Liabilities and Equity */}
          <div className="border-t-2 border-gray-300 pt-4">
            <div className="flex justify-between items-center">
              <span className="text-lg font-bold text-gray-900">TOTAL LIABILITIES AND EQUITY</span>
              <span className="text-lg font-bold text-purple-600">
                ${(mockBalanceSheet.totalLiabilities + mockBalanceSheet.totalEquity).toLocaleString()}
              </span>
            </div>
            <div className="mt-2 text-sm">
              <span className={`font-semibold ${mockBalanceSheet.isBalanced ? 'text-green-600' : 'text-red-600'}`}>
                {mockBalanceSheet.isBalanced ? '✓ Assets = Liabilities + Equity' : '✗ Balance Sheet does not balance'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Financial Statements</h3>
          <p className="text-gray-500">Generate comprehensive financial reports</p>
        </div>
        <button
          onClick={exportStatement}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
        >
          <Download className="h-4 w-4" />
          <span>Print Report</span>
        </button>
      </div>

      {/* Statement Type Selector */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <div className="flex space-x-2 overflow-x-auto">
          {statements.map((statement) => {
            const Icon = statement.icon;
            return (
              <button
                key={statement.id}
                onClick={() => setActiveStatement(statement.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
                  activeStatement === statement.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{statement.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Date Range Selector */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {activeStatement !== 'trial-balance' && activeStatement !== 'balance-sheet' && (
            <>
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
            </>
          )}
          {(activeStatement === 'trial-balance' || activeStatement === 'balance-sheet') && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">As of Date</label>
              <input
                type="date"
                value={asOfDate}
                onChange={(e) => setAsOfDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}
        </div>
      </div>

      {/* Statement Content */}
      <div id="statement-content">
        {activeStatement === 'trial-balance' && renderTrialBalance()}
        {activeStatement === 'income-statement' && renderIncomeStatement()}
        {activeStatement === 'balance-sheet' && renderBalanceSheet()}
      </div>
    </div>
  );
};

export default FinancialStatements;