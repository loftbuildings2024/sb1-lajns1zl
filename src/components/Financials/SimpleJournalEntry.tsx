import React, { useState } from 'react';
import { Plus, Trash2, Calendar, DollarSign, BookOpen, Save, X, CreditCard as Edit, Eye, FileText, AlertCircle, CheckCircle } from 'lucide-react';
import Modal from '../Common/Modal';
import JournalEntryForm from './JournalEntryForm';

interface JournalEntryLine {
  id: string;
  accountId: string;
  accountName: string;
  accountCode: string;
  debitAmount: number;
  creditAmount: number;
  description: string;
  costCenterId?: string;
  costCenterName?: string;
  projectId?: string;
  projectName?: string;
  contractorId?: string;
  contractorName?: string;
  clientId?: string;
  clientName?: string;
}

interface JournalEntryData {
  id: string;
  entryNumber: string;
  date: string;
  description: string;
  reference?: string;
  lines: JournalEntryLine[];
  totalDebits: number;
  totalCredits: number;
  isBalanced: boolean;
  status: 'draft' | 'posted' | 'reversed';
  createdBy: string;
  createdAt: string;
  postedAt?: string;
  postedBy?: string;
}

const SimpleJournalEntry: React.FC = () => {
  const [entries, setEntries] = useState<JournalEntryData[]>([
    {
      id: '1',
      entryNumber: 'JE-2024-001',
      date: '2024-02-15',
      description: 'دفع مستحقات مقاول أعمال الأساسات',
      reference: 'INV-001',
      totalDebits: 85000,
      totalCredits: 85000,
      isBalanced: true,
      status: 'posted',
      createdBy: 'أحمد محمد',
      createdAt: '2024-02-15T10:30:00Z',
      postedAt: '2024-02-15T11:00:00Z',
      postedBy: 'أحمد محمد',
      lines: [
        {
          id: '1',
          accountId: '5002',
          accountName: 'تكلفة العمالة',
          accountCode: '5002',
          debitAmount: 85000,
          creditAmount: 0,
          description: 'دفع مستحقات أعمال الأساسات',
          costCenterId: 'cc001',
          costCenterName: 'مشاريع سكنية',
          projectId: '1',
          projectName: 'مجمع سكني الواحة',
          contractorId: '1',
          contractorName: 'شركة البناء المتميز'
        },
        {
          id: '2',
          accountId: '1001',
          accountName: 'النقدية',
          accountCode: '1001',
          debitAmount: 0,
          creditAmount: 85000,
          description: 'دفع نقدي',
          costCenterId: '',
          costCenterName: '',
          projectId: '',
          projectName: '',
          contractorId: '',
          contractorName: ''
        }
      ]
    },
    {
      id: '2',
      entryNumber: 'JE-2024-002',
      date: '2024-02-20',
      description: 'تحصيل دفعة من العميل',
      reference: 'REC-001',
      totalDebits: 150000,
      totalCredits: 150000,
      isBalanced: true,
      status: 'posted',
      createdBy: 'سارة أحمد',
      createdAt: '2024-02-20T09:15:00Z',
      postedAt: '2024-02-20T09:30:00Z',
      postedBy: 'سارة أحمد',
      lines: [
        {
          id: '1',
          accountId: '1001',
          accountName: 'النقدية',
          accountCode: '1001',
          debitAmount: 150000,
          creditAmount: 0,
          description: 'تحصيل دفعة الأساسات',
          costCenterId: '',
          costCenterName: '',
          projectId: '1',
          projectName: 'مجمع سكني الواحة',
          clientId: '1',
          clientName: 'شركة التطوير العقاري'
        },
        {
          id: '2',
          accountId: '1002',
          accountName: 'العملاء',
          accountCode: '1002',
          debitAmount: 0,
          creditAmount: 150000,
          description: 'تحصيل مستحقات العميل',
          costCenterId: '',
          costCenterName: '',
          projectId: '1',
          projectName: 'مجمع سكني الواحة',
          clientId: '1',
          clientName: 'شركة التطوير العقاري'
        }
      ]
    },
    {
      id: '3',
      entryNumber: 'JE-2024-003',
      date: '2024-02-25',
      description: 'قيد إهلاك شهري للمعدات',
      reference: 'DEP-001',
      totalDebits: 8500,
      totalCredits: 8500,
      isBalanced: true,
      status: 'draft',
      createdBy: 'محمد علي',
      createdAt: '2024-02-25T14:20:00Z',
      lines: [
        {
          id: '1',
          accountId: '5005',
          accountName: 'مصاريف إهلاك',
          accountCode: '5005',
          debitAmount: 8500,
          creditAmount: 0,
          description: 'إهلاك شهري للمعدات',
          costCenterId: 'cc001',
          costCenterName: 'مشاريع سكنية',
          projectId: '1',
          projectName: 'مجمع سكني الواحة'
        },
        {
          id: '2',
          accountId: '1005',
          accountName: 'مجمع إهلاك المعدات',
          accountCode: '1005',
          debitAmount: 0,
          creditAmount: 8500,
          description: 'مجمع إهلاك المعدات',
          costCenterId: '',
          costCenterName: '',
          projectId: '',
          projectName: ''
        }
      ]
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedMonth, setSelectedMonth] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JournalEntryData | null>(null);
  const [viewingEntry, setViewingEntry] = useState<JournalEntryData | null>(null);

  const statuses = ['All', 'draft', 'posted', 'reversed'];
  const months = ['All', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const getJournalStatusColor = (status: JournalEntryData['status']) => {
    switch (status) {
      case 'draft': return 'bg-yellow-100 text-yellow-800';
      case 'posted': return 'bg-green-100 text-green-800';
      case 'reversed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredEntries = entries.filter(entry => {
    const entryDate = new Date(entry.date);
    const entryMonth = entryDate.toLocaleString('default', { month: 'long' });
    
    const matchesSearch = entry.entryNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         entry.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (entry.reference || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'All' || entry.status === selectedStatus;
    const matchesMonth = selectedMonth === 'All' || entryMonth === selectedMonth;
    return matchesSearch && matchesStatus && matchesMonth;
  });

  const handleCreateEntry = (entryData: Omit<JournalEntryData, 'id' | 'entryNumber' | 'createdAt' | 'createdBy'>) => {
    const entryNumber = `JE-${new Date().getFullYear()}-${String(entries.length + 1).padStart(3, '0')}`;
    const newEntry: JournalEntryData = {
      ...entryData,
      id: (entries.length + 1).toString(),
      entryNumber,
      createdAt: new Date().toISOString(),
      createdBy: 'المستخدم الحالي'
    };
    setEntries([...entries, newEntry]);
    setIsModalOpen(false);
  };

  const handleUpdateEntry = (entryData: Omit<JournalEntryData, 'id' | 'entryNumber' | 'createdAt' | 'createdBy'>) => {
    if (editingEntry) {
      const updatedEntries = entries.map(e => 
        e.id === editingEntry.id 
          ? { 
              ...entryData, 
              id: editingEntry.id, 
              entryNumber: editingEntry.entryNumber,
              createdAt: editingEntry.createdAt,
              createdBy: editingEntry.createdBy
            } 
          : e
      );
      setEntries(updatedEntries);
      setEditingEntry(null);
      setIsModalOpen(false);
    }
  };

  const handleDeleteEntry = (entryId: string) => {
    const entry = entries.find(e => e.id === entryId);
    if (entry?.status === 'posted') {
      alert('لا يمكن حذف قيد مرحل. يجب عكس القيد أولاً.');
      return;
    }
    
    if (confirm('هل أنت متأكد من حذف هذا القيد؟')) {
      setEntries(entries.filter(e => e.id !== entryId));
    }
  };

  const handleReverseEntry = (entryId: string) => {
    if (confirm('هل تريد عكس هذا القيد؟ سيتم إنشاء قيد عكسي تلقائياً.')) {
      const originalEntry = entries.find(e => e.id === entryId);
      if (originalEntry && originalEntry.status === 'posted') {
        // Create reverse entry
        const reverseEntry: JournalEntryData = {
          ...originalEntry,
          id: (entries.length + 1).toString(),
          entryNumber: `REV-${originalEntry.entryNumber}`,
          description: `عكس قيد: ${originalEntry.description}`,
          reference: `REV-${originalEntry.reference}`,
          lines: originalEntry.lines.map(line => ({
            ...line,
            id: `rev-${line.id}`,
            debitAmount: line.creditAmount,
            creditAmount: line.debitAmount,
            description: `عكس: ${line.description}`
          })),
          status: 'posted',
          createdAt: new Date().toISOString(),
          createdBy: 'المستخدم الحالي',
          postedAt: new Date().toISOString(),
          postedBy: 'المستخدم الحالي'
        };

        // Mark original as reversed and add reverse entry
        const updatedEntries = entries.map(e => 
          e.id === entryId ? { ...e, status: 'reversed' as const } : e
        );
        setEntries([...updatedEntries, reverseEntry]);
      }
    }
  };

  const handlePostEntry = (entryId: string) => {
    if (confirm('هل تريد ترحيل هذا القيد؟ سيؤثر على القوائم المالية.')) {
      const updatedEntries = entries.map(e => 
        e.id === entryId 
          ? { 
              ...e, 
              status: 'posted' as const,
              postedAt: new Date().toISOString(),
              postedBy: 'المستخدم الحالي'
            } 
          : e
      );
      setEntries(updatedEntries);
    }
  };

  const openEditModal = (entry: JournalEntryData) => {
    if (entry.status === 'posted') {
      alert('لا يمكن تعديل قيد مرحل. يمكنك عكس القيد وإنشاء قيد جديد.');
      return;
    }
    setEditingEntry(entry);
    setIsModalOpen(true);
  };

  const openViewModal = (entry: JournalEntryData) => {
    setViewingEntry(entry);
    setIsViewModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingEntry(null);
    setIsModalOpen(true);
  };

  const exportJournalReport = () => {
    const printContent = document.getElementById('journal-content');
    if (printContent) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>تقرير قيود اليومية</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 20px; direction: rtl; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: right; }
                th { background-color: #f2f2f2; font-weight: bold; }
                .header { text-align: center; margin-bottom: 20px; }
                .summary { margin: 20px 0; padding: 15px; background: #f9f9f9; }
                .posted { background-color: #f0f9ff; }
                .draft { background-color: #fffbeb; }
                .reversed { background-color: #fef2f2; }
              </style>
            </head>
            <body>
              <div class="header">
                <h1>تقرير قيود اليومية</h1>
                <p>تاريخ الإنشاء: ${new Date().toLocaleDateString('ar-SA')}</p>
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

  const postedEntries = entries.filter(e => e.status === 'posted').length;
  const draftEntries = entries.filter(e => e.status === 'draft').length;
  const reversedEntries = entries.filter(e => e.status === 'reversed').length;
  const totalDebits = entries.filter(e => e.status === 'posted').reduce((sum, e) => sum + e.totalDebits, 0);
  const totalCredits = entries.filter(e => e.status === 'posted').reduce((sum, e) => sum + e.totalCredits, 0);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">قيود اليومية</h3>
          <p className="text-gray-500">إدارة القيود المحاسبية مع المدين والدائن ومراكز التكلفة</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={exportJournalReport}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
          >
            <FileText className="h-4 w-4" />
            <span>تصدير التقرير</span>
          </button>
          <button 
            onClick={openCreateModal}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>قيد جديد</span>
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">إجمالي القيود</p>
              <p className="text-2xl font-bold text-blue-700">{entries.length}</p>
            </div>
            <BookOpen className="h-8 w-8 text-blue-500" />
          </div>
        </div>
        
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">قيود مرحلة</p>
              <p className="text-2xl font-bold text-green-700">{postedEntries}</p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-500" />
          </div>
        </div>
        
        <div className="bg-yellow-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-yellow-600">مسودات</p>
              <p className="text-2xl font-bold text-yellow-700">{draftEntries}</p>
            </div>
            <Edit className="h-8 w-8 text-yellow-500" />
          </div>
        </div>
        
        <div className="bg-red-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-red-600">قيود معكوسة</p>
              <p className="text-2xl font-bold text-red-700">{reversedEntries}</p>
            </div>
            <X className="h-8 w-8 text-red-500" />
          </div>
        </div>
        
        <div className="bg-purple-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600">إجمالي المبالغ</p>
              <p className="text-2xl font-bold text-purple-700">${totalDebits.toLocaleString()}</p>
            </div>
            <DollarSign className="h-8 w-8 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <input
              type="text"
              placeholder="البحث في القيود..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {statuses.map(status => (
              <option key={status} value={status}>
                {status === 'All' ? 'جميع الحالات' : 
                 status === 'draft' ? 'مسودة' :
                 status === 'posted' ? 'مرحل' : 'معكوس'}
              </option>
            ))}
          </select>

          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {months.map(month => (
              <option key={month} value={month}>
                {month === 'All' ? 'جميع الشهور' : month}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Journal Entries Table */}
      <div id="journal-content" className="overflow-hidden border border-gray-200 rounded-lg">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">رقم القيد</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">التاريخ</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">الوصف</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">المرجع</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">المدين</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الدائن</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">الحالة</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredEntries.map((entry) => (
                <tr key={entry.id} className={`hover:bg-gray-50 ${
                  entry.status === 'posted' ? 'bg-green-50' :
                  entry.status === 'reversed' ? 'bg-red-50' : 'bg-yellow-50'
                }`}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => openViewModal(entry)}
                      className="text-blue-600 hover:text-blue-900 font-medium"
                    >
                      {entry.entryNumber}
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 text-gray-400 mr-1" />
                      {new Date(entry.date).toLocaleDateString('ar-SA')}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    <div className="max-w-xs">
                      <div className="font-medium">{entry.description}</div>
                      <div className="text-xs text-gray-500 mt-1">
                        بواسطة: {entry.createdBy}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {entry.reference || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-blue-600">
                    ${entry.totalDebits.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-green-600">
                    ${entry.totalCredits.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col space-y-1">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getJournalStatusColor(entry.status)}`}>
                        {entry.status === 'draft' ? 'مسودة' :
                         entry.status === 'posted' ? 'مرحل' : 'معكوس'}
                      </span>
                      {!entry.isBalanced && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          <AlertCircle className="h-3 w-3 mr-1" />
                          غير متوازن
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => openViewModal(entry)}
                        className="text-purple-600 hover:text-purple-900"
                        title="عرض التفاصيل"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      
                      {entry.status === 'draft' && (
                        <>
                          <button 
                            onClick={() => openEditModal(entry)}
                            className="text-blue-600 hover:text-blue-900"
                            title="تعديل"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={() => handlePostEntry(entry.id)}
                            className="text-green-600 hover:text-green-900"
                            title="ترحيل"
                          >
                            <Save className="h-4 w-4" />
                          </button>
                        </>
                      )}
                      
                      {entry.status === 'posted' && (
                        <button 
                          onClick={() => handleReverseEntry(entry.id)}
                          className="text-orange-600 hover:text-orange-900"
                          title="عكس القيد"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                      
                      {entry.status === 'draft' && (
                        <button 
                          onClick={() => handleDeleteEntry(entry.id)}
                          className="text-red-600 hover:text-red-900"
                          title="حذف"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Journal Entry Form Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingEntry(null);
        }}
        title={editingEntry ? 'تعديل القيد' : 'قيد يومية جديد'}
        size="xl"
      >
        <JournalEntryForm
          entry={editingEntry || undefined}
          onSubmit={editingEntry ? handleUpdateEntry : handleCreateEntry}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingEntry(null);
          }}
        />
      </Modal>

      {/* View Entry Modal */}
      {viewingEntry && (
        <Modal
          isOpen={isViewModalOpen}
          onClose={() => {
            setIsViewModalOpen(false);
            setViewingEntry(null);
          }}
          title={`تفاصيل القيد: ${viewingEntry.entryNumber}`}
          size="xl"
        >
          <div className="space-y-6">
            {/* Entry Header Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <label className="text-sm font-medium text-gray-700">التاريخ</label>
                <p className="text-gray-900">{new Date(viewingEntry.date).toLocaleDateString('ar-SA')}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">المرجع</label>
                <p className="text-gray-900">{viewingEntry.reference || '-'}</p>
              </div>
              <div className="md:col-span-2">
                <label className="text-sm font-medium text-gray-700">الوصف</label>
                <p className="text-gray-900">{viewingEntry.description}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">أنشأ بواسطة</label>
                <p className="text-gray-900">{viewingEntry.createdBy}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">تاريخ الإنشاء</label>
                <p className="text-gray-900">{new Date(viewingEntry.createdAt).toLocaleDateString('ar-SA')}</p>
              </div>
              {viewingEntry.postedAt && (
                <>
                  <div>
                    <label className="text-sm font-medium text-gray-700">رحل بواسطة</label>
                    <p className="text-gray-900">{viewingEntry.postedBy}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">تاريخ الترحيل</label>
                    <p className="text-gray-900">{new Date(viewingEntry.postedAt).toLocaleDateString('ar-SA')}</p>
                  </div>
                </>
              )}
            </div>

            {/* Entry Lines Details */}
            <div>
              <h4 className="text-lg font-medium text-gray-900 mb-4">تفاصيل القيد</h4>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">الحساب</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">الوصف</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">مركز التكلفة</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">المشروع</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">المدين</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">الدائن</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {viewingEntry.lines.map((line) => (
                      <tr key={line.id}>
                        <td className="px-4 py-3 text-sm">
                          <div>
                            <span className="font-medium text-gray-900">{line.accountName}</span>
                            <span className="text-gray-500 ml-2">({line.accountCode})</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">{line.description}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {line.costCenterName || '-'}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          <div>
                            {line.projectName && <div>{line.projectName}</div>}
                            {line.contractorName && <div className="text-xs text-purple-600">مقاول: {line.contractorName}</div>}
                            {line.clientName && <div className="text-xs text-blue-600">عميل: {line.clientName}</div>}
                            {!line.projectName && !line.contractorName && !line.clientName && '-'}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-right font-medium text-blue-600">
                          {line.debitAmount > 0 ? `$${line.debitAmount.toLocaleString()}` : '-'}
                        </td>
                        <td className="px-4 py-3 text-sm text-right font-medium text-green-600">
                          {line.creditAmount > 0 ? `$${line.creditAmount.toLocaleString()}` : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50">
                    <tr>
                      <td colSpan={4} className="px-4 py-3 text-sm font-medium text-gray-900">الإجماليات:</td>
                      <td className="px-4 py-3 text-sm text-right font-bold text-blue-600">
                        ${viewingEntry.totalDebits.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-sm text-right font-bold text-green-600">
                        ${viewingEntry.totalCredits.toLocaleString()}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Entry Status and Balance */}
            <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
              <div className="flex space-x-2">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getJournalStatusColor(viewingEntry.status)}`}>
                  {viewingEntry.status === 'draft' ? 'مسودة' :
                   viewingEntry.status === 'posted' ? 'مرحل' : 'معكوس'}
                </span>
                {viewingEntry.isBalanced ? (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                    <CheckCircle className="h-4 w-4 mr-1" />
                    متوازن
                  </span>
                ) : (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    غير متوازن
                  </span>
                )}
              </div>
              <div className="text-sm text-gray-500">
                {viewingEntry.postedAt ? (
                  <span>رحل في {new Date(viewingEntry.postedAt).toLocaleDateString('ar-SA')}</span>
                ) : (
                  <span>لم يرحل بعد</span>
                )}
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default SimpleJournalEntry;