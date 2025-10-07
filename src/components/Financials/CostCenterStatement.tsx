import React, { useState } from 'react';
import { Calendar, Filter, Download, FileText, Search, User, Building2, FolderOpen, DollarSign, TrendingUp, TrendingDown } from 'lucide-react';
import Modal from '../Common/Modal';
import { CostCenter, CostCenterTransaction } from '../../types';

interface CostCenterStatementProps {
  isOpen: boolean;
  onClose: () => void;
  costCenter: CostCenter;
}

const CostCenterStatement: React.FC<CostCenterStatementProps> = ({
  isOpen,
  onClose,
  costCenter
}) => {
  const [dateFrom, setDateFrom] = useState('2024-01-01');
  const [dateTo, setDateTo] = useState('2024-12-31');
  const [selectedAccount, setSelectedAccount] = useState('All');
  const [transactionType, setTransactionType] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  // Filter transactions based on criteria
  const filteredTransactions = costCenter.transactions.filter(transaction => {
    const transactionDate = new Date(transaction.date);
    const fromDate = new Date(dateFrom);
    const toDate = new Date(dateTo);
    
    const dateMatch = transactionDate >= fromDate && transactionDate <= toDate;
    const accountMatch = selectedAccount === 'All' || transaction.accountId === selectedAccount;
    const typeMatch = transactionType === 'All' || 
      (transactionType === 'Debit' && transaction.debitAmount > 0) ||
      (transactionType === 'Credit' && transaction.creditAmount > 0);
    const searchMatch = searchTerm === '' || 
      transaction.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.reference.toLowerCase().includes(searchTerm.toLowerCase());
    
    return dateMatch && accountMatch && typeMatch && searchMatch;
  });

  // Calculate totals for filtered transactions
  const totalDebits = filteredTransactions.reduce((sum, t) => sum + t.debitAmount, 0);
  const totalCredits = filteredTransactions.reduce((sum, t) => sum + t.creditAmount, 0);
  const netAmount = totalDebits - totalCredits;

  // Get unique accounts from transactions
  const accounts = ['All', ...new Set(costCenter.transactions.map(t => t.accountName))];

  const exportStatement = () => {
    const printContent = document.getElementById('cost-center-statement-content');
    if (printContent) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>كشف مركز التكلفة - ${costCenter.name}</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 20px; direction: rtl; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: right; }
                th { background-color: #f2f2f2; font-weight: bold; }
                .header { text-align: center; margin-bottom: 20px; }
                .summary { margin: 20px 0; padding: 15px; background: #f9f9f9; }
                .positive { color: #059669; font-weight: bold; }
                .negative { color: #DC2626; font-weight: bold; }
              </style>
            </head>
            <body>
              <div class="header">
                <h1>كشف حساب مركز التكلفة</h1>
                <h2>${costCenter.code} - ${costCenter.name}</h2>
                <p>الفترة: ${dateFrom} إلى ${dateTo}</p>
                <p>تاريخ الإنشاء: ${new Date().toLocaleDateString('ar-SA')}</p>
              </div>
              
              <div class="summary">
                <h3>ملخص مركز التكلفة</h3>
                <p>إجمالي المدين: <span class="positive">${totalDebits.toLocaleString()} ريال</span></p>
                <p>إجمالي الدائن: <span class="negative">${totalCredits.toLocaleString()} ريال</span></p>
                <p>صافي النتيجة: <span class="${netAmount >= 0 ? 'positive' : 'negative'}">${netAmount.toLocaleString()} ريال</span></p>
                <p>عدد المعاملات: ${filteredTransactions.length}</p>
                ${costCenter.clientName ? `<p>العميل: ${costCenter.clientName}</p>` : ''}
                ${costCenter.projectName ? `<p>المشروع: ${costCenter.projectName}</p>` : ''}
              </div>
              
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
      title={`كشف مركز التكلفة - ${costCenter.name} (${costCenter.code})`}
      size="xl"
    >
      <div id="cost-center-statement-content" className="space-y-6">
        {/* Statement Header */}
        <div className="bg-gray-50 p-6 rounded-lg">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-xl font-bold text-gray-900">{costCenter.name}</h3>
              <p className="text-gray-600">رمز مركز التكلفة: {costCenter.code}</p>
              {costCenter.description && (
                <p className="text-sm text-gray-500 mt-1">{costCenter.description}</p>
              )}
              <div className="mt-2 space-y-1">
                {costCenter.clientName && (
                  <div className="flex items-center text-sm text-blue-600">
                    <Users className="h-4 w-4 mr-1" />
                    <span>العميل: {costCenter.clientName}</span>
                  </div>
                )}
                {costCenter.projectName && (
                  <div className="flex items-center text-sm text-green-600">
                    <FolderOpen className="h-4 w-4 mr-1" />
                    <span>المشروع: {costCenter.projectName}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">فترة الكشف</p>
              <p className="font-semibold">{dateFrom} إلى {dateTo}</p>
              <p className="text-sm text-gray-500 mt-2">الحالة</p>
              <p className={`text-lg font-bold ${costCenter.isActive ? 'text-green-600' : 'text-red-600'}`}>
                {costCenter.isActive ? 'نشط' : 'غير نشط'}
              </p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">من تاريخ</label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">إلى تاريخ</label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">الحساب</label>
              <select
                value={selectedAccount}
                onChange={(e) => setSelectedAccount(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {accounts.map(account => (
                  <option key={account} value={account}>{account}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">نوع المعاملة</label>
              <select
                value={transactionType}
                onChange={(e) => setTransactionType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="All">جميع المعاملات</option>
                <option value="Debit">المدين فقط</option>
                <option value="Credit">الدائن فقط</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">البحث</label>
              <div className="relative">
                <Search className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="البحث في المعاملات..."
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
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600">إجمالي المدين</p>
                <p className="text-xl font-bold text-blue-700">${totalDebits.toLocaleString()}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-500" />
            </div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600">إجمالي الدائن</p>
                <p className="text-xl font-bold text-green-700">${totalCredits.toLocaleString()}</p>
              </div>
              <TrendingDown className="h-8 w-8 text-green-500" />
            </div>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-600">صافي النتيجة</p>
                <p className={`text-xl font-bold ${netAmount >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                  ${Math.abs(netAmount).toLocaleString()}
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-purple-500" />
            </div>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-600">عدد المعاملات</p>
                <p className="text-xl font-bold text-orange-700">{filteredTransactions.length}</p>
              </div>
              <FileText className="h-8 w-8 text-orange-500" />
            </div>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h4 className="font-semibold text-gray-900">سجل المعاملات ({filteredTransactions.length} معاملة)</h4>
            <button
              onClick={exportStatement}
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg text-sm flex items-center space-x-1"
            >
              <Download className="h-3 w-3" />
              <span>طباعة الكشف</span>
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">التاريخ</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الوصف</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الحساب</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">المرجع</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">المشروع/العميل</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">المدين</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الدائن</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredTransactions.map((transaction) => (
                  <tr key={transaction.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 text-gray-400 ml-1" />
                        {new Date(transaction.date).toLocaleDateString('ar-SA')}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <div>
                        <div className="font-medium">{transaction.description}</div>
                        {transaction.journalEntryNumber && (
                          <div className="text-xs text-blue-600">
                            قيد رقم: {transaction.journalEntryNumber}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <div>
                        <span className="font-medium">{transaction.accountName}</span>
                        <span className="text-gray-500 mr-2">({transaction.accountCode})</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {transaction.reference}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <div className="space-y-1">
                        {transaction.projectName && (
                          <div className="flex items-center">
                            <FolderOpen className="h-3 w-3 text-blue-500 ml-1" />
                            <span>{transaction.projectName}</span>
                          </div>
                        )}
                        {transaction.clientName && (
                          <div className="flex items-center">
                            <User className="h-3 w-3 text-green-500 ml-1" />
                            <span>{transaction.clientName}</span>
                          </div>
                        )}
                        {transaction.contractorName && (
                          <div className="flex items-center">
                            <Building2 className="h-3 w-3 text-purple-500 ml-1" />
                            <span>{transaction.contractorName}</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-blue-600">
                      {transaction.debitAmount > 0 ? `${transaction.debitAmount.toLocaleString()} ريال` : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-green-600">
                      {transaction.creditAmount > 0 ? `${transaction.creditAmount.toLocaleString()} ريال` : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-gray-50">
                <tr>
                  <td colSpan={5} className="px-6 py-3 text-sm font-medium text-gray-900 text-right">الإجماليات:</td>
                  <td className="px-6 py-3 text-sm text-right font-bold text-blue-600">
                    {totalDebits.toLocaleString()} ريال
                  </td>
                  <td className="px-6 py-3 text-sm text-right font-bold text-green-600">
                    {totalCredits.toLocaleString()} ريال
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Performance Analysis */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-medium text-gray-900 mb-3">تحليل الأداء للفترة المحددة</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-gray-700 font-medium">إجمالي التكاليف:</span>
              <span className="mr-2 font-bold text-red-900">
                {totalDebits.toLocaleString()} ريال
              </span>
            </div>
            <div>
              <span className="text-gray-700 font-medium">إجمالي الإيرادات:</span>
              <span className="mr-2 font-bold text-green-900">
                {totalCredits.toLocaleString()} ريال
              </span>
            </div>
            <div>
              <span className="text-gray-700 font-medium">صافي النتيجة:</span>
              <span className={`mr-2 font-bold ${netAmount >= 0 ? 'text-green-900' : 'text-red-900'}`}>
                {Math.abs(netAmount).toLocaleString()} ريال {netAmount >= 0 ? '(ربح)' : '(خسارة)'}
              </span>
            </div>
          </div>
          <p className="text-xs text-gray-600 mt-2">
            * التحليل مبني على المعاملات المرشحة للفترة المحددة فقط
          </p>
        </div>
      </div>
    </Modal>
  );
};

export default CostCenterStatement;