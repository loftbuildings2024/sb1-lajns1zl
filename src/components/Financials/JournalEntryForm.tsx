import React, { useState } from 'react';
import { Plus, Trash2, AlertCircle, Users, Building2, Calculator, Save, FileText, DollarSign } from 'lucide-react';
import FormField from '../Common/FormField';
import { mockContractors, mockProjects, mockClients } from '../../data/mockData';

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

interface JournalEntry {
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

// Mock accounts data - in a real app, this would come from the AccountTree
const mockAccounts = [
  { id: '1001', code: '1001', name: 'النقدية', classification: 'assets', normalBalance: 'debit' },
  { id: '1002', code: '1002', name: 'العملاء', classification: 'assets', normalBalance: 'debit' },
  { id: '1003', code: '1003', name: 'المعدات', classification: 'assets', normalBalance: 'debit' },
  { id: '1004', code: '1004', name: 'المركبات', classification: 'assets', normalBalance: 'debit' },
  { id: '1005', code: '1005', name: 'مجمع إهلاك المعدات', classification: 'assets', normalBalance: 'credit' },
  { id: '1006', code: '1006', name: 'مجمع إهلاك المركبات', classification: 'assets', normalBalance: 'credit' },
  { id: '2001', code: '2001', name: 'الموردين', classification: 'liabilities', normalBalance: 'credit' },
  { id: '2002', code: '2002', name: 'أوراق الدفع', classification: 'liabilities', normalBalance: 'credit' },
  { id: '2003', code: '2003', name: 'مصاريف مستحقة', classification: 'liabilities', normalBalance: 'credit' },
  { id: '2004', code: '2004', name: 'رواتب مستحقة', classification: 'liabilities', normalBalance: 'credit' },
  { id: '3001', code: '3001', name: 'رأس المال', classification: 'equity', normalBalance: 'credit' },
  { id: '3002', code: '3002', name: 'الأرباح المحتجزة', classification: 'equity', normalBalance: 'credit' },
  { id: '4001', code: '4001', name: 'إيرادات المقاولات', classification: 'revenues', normalBalance: 'credit' },
  { id: '4002', code: '4002', name: 'إيرادات الخدمات', classification: 'revenues', normalBalance: 'credit' },
  { id: '5001', code: '5001', name: 'تكلفة المواد', classification: 'expenses', normalBalance: 'debit' },
  { id: '5002', code: '5002', name: 'تكلفة العمالة', classification: 'expenses', normalBalance: 'debit' },
  { id: '5003', code: '5003', name: 'مصاريف المعدات', classification: 'expenses', normalBalance: 'debit' },
  { id: '5004', code: '5004', name: 'مصاريف إدارية', classification: 'expenses', normalBalance: 'debit' },
  { id: '5005', code: '5005', name: 'مصاريف إهلاك', classification: 'expenses', normalBalance: 'debit' },
  { id: '5006', code: '5006', name: 'مصاريف نقل', classification: 'expenses', normalBalance: 'debit' }
];

// Mock cost centers
const mockCostCenters = [
  { id: 'cc001', code: 'CC001', name: 'مشاريع سكنية' },
  { id: 'cc002', code: 'CC002', name: 'مشاريع تجارية' },
  { id: 'cc003', code: 'CC003', name: 'مشاريع حكومية' },
  { id: 'cc004', code: 'CC004', name: 'الإدارة العامة' },
  { id: 'cc005', code: 'CC005', name: 'المبيعات والتسويق' },
  { id: 'cc006', code: 'CC006', name: 'الصيانة والخدمات' }
];

interface JournalEntryFormProps {
  entry?: JournalEntry;
  onSubmit: (entry: Omit<JournalEntry, 'id' | 'entryNumber' | 'createdAt' | 'createdBy'>) => void;
  onCancel: () => void;
}

const JournalEntryForm: React.FC<JournalEntryFormProps> = ({ entry, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    date: entry?.date || new Date().toISOString().split('T')[0],
    description: entry?.description || '',
    reference: entry?.reference || '',
    status: entry?.status || 'draft'
  });

  const [lines, setLines] = useState<JournalEntryLine[]>(
    entry?.lines || [
      {
        id: '1',
        accountId: '',
        accountName: '',
        accountCode: '',
        debitAmount: 0,
        creditAmount: 0,
        description: '',
        costCenterId: '',
        costCenterName: '',
        projectId: '',
        projectName: '',
        contractorId: '',
        contractorName: '',
        clientId: '',
        clientName: ''
      },
      {
        id: '2',
        accountId: '',
        accountName: '',
        accountCode: '',
        debitAmount: 0,
        creditAmount: 0,
        description: '',
        costCenterId: '',
        costCenterName: '',
        projectId: '',
        projectName: '',
        contractorId: '',
        contractorName: '',
        clientId: '',
        clientName: ''
      }
    ]
  );

  const accountOptions = mockAccounts.map(account => ({
    value: account.id,
    label: `${account.code} - ${account.name}`
  }));

  const costCenterOptions = mockCostCenters.map(cc => ({
    value: cc.id,
    label: `${cc.code} - ${cc.name}`
  }));

  const contractorOptions = mockContractors.map(contractor => ({
    value: contractor.id,
    label: `${contractor.contractorNumber} - ${contractor.name}`
  }));

  const clientOptions = mockClients.map(client => ({
    value: client.id,
    label: `${client.clientNumber} - ${client.name}`
  }));

  const projectOptions = mockProjects.map(project => ({
    value: project.id,
    label: project.name
  }));

  const addLine = () => {
    const newLine: JournalEntryLine = {
      id: (lines.length + 1).toString(),
      accountId: '',
      accountName: '',
      accountCode: '',
      debitAmount: 0,
      creditAmount: 0,
      description: '',
      costCenterId: '',
      costCenterName: '',
      projectId: '',
      projectName: '',
      contractorId: '',
      contractorName: '',
      clientId: '',
      clientName: ''
    };
    setLines([...lines, newLine]);
  };

  const removeLine = (lineId: string) => {
    if (lines.length > 2) {
      setLines(lines.filter(line => line.id !== lineId));
    }
  };

  const updateLine = (lineId: string, field: keyof JournalEntryLine, value: any) => {
    setLines(lines.map(line => {
      if (line.id === lineId) {
        const updatedLine = { ...line, [field]: value };
        
        // Auto-populate account details when account is selected
        if (field === 'accountId') {
          const account = mockAccounts.find(acc => acc.id === value);
          if (account) {
            updatedLine.accountName = account.name;
            updatedLine.accountCode = account.code;
          }
        }
        
        // Auto-populate cost center name
        if (field === 'costCenterId') {
          const costCenter = mockCostCenters.find(cc => cc.id === value);
          if (costCenter) {
            updatedLine.costCenterName = costCenter.name;
          }
        }
        
        // Auto-populate project name
        if (field === 'projectId') {
          const project = mockProjects.find(p => p.id === value);
          if (project) {
            updatedLine.projectName = project.name;
            // Clear contractor and client when project is selected
            updatedLine.contractorId = '';
            updatedLine.contractorName = '';
            updatedLine.clientId = '';
            updatedLine.clientName = '';
          }
        }
        
        // Auto-populate contractor name
        if (field === 'contractorId') {
          const contractor = mockContractors.find(c => c.id === value);
          if (contractor) {
            updatedLine.contractorName = contractor.name;
            // Clear project and client when contractor is selected
            updatedLine.projectId = '';
            updatedLine.projectName = '';
            updatedLine.clientId = '';
            updatedLine.clientName = '';
          }
        }
        
        // Auto-populate client name
        if (field === 'clientId') {
          const client = mockClients.find(c => c.id === value);
          if (client) {
            updatedLine.clientName = client.name;
            // Clear project and contractor when client is selected
            updatedLine.projectId = '';
            updatedLine.projectName = '';
            updatedLine.contractorId = '';
            updatedLine.contractorName = '';
          }
        }
        
        // Ensure only debit OR credit has a value, not both
        if (field === 'debitAmount' && value > 0) {
          updatedLine.creditAmount = 0;
        }
        if (field === 'creditAmount' && value > 0) {
          updatedLine.debitAmount = 0;
        }
        
        return updatedLine;
      }
      return line;
    }));
  };

  const totalDebits = lines.reduce((sum, line) => sum + (line.debitAmount || 0), 0);
  const totalCredits = lines.reduce((sum, line) => sum + (line.creditAmount || 0), 0);
  const isBalanced = totalDebits === totalCredits && totalDebits > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isBalanced) {
      alert('يجب أن يكون القيد متوازناً (إجمالي المدين = إجمالي الدائن)');
      return;
    }
    
    if (lines.some(line => !line.accountId || (!line.debitAmount && !line.creditAmount))) {
      alert('يجب اختيار حساب وإدخال مبلغ في المدين أو الدائن لكل سطر');
      return;
    }

    onSubmit({
      ...formData,
      lines,
      totalDebits,
      totalCredits,
      isBalanced,
      postedAt: formData.status === 'posted' ? new Date().toISOString() : undefined,
      postedBy: formData.status === 'posted' ? 'Current User' : undefined
    });
  };

  const statusOptions = [
    { value: 'draft', label: 'مسودة' },
    { value: 'posted', label: 'مرحل' }
  ];

  // Quick entry templates
  const applyTemplate = (templateType: string) => {
    switch (templateType) {
      case 'cash-purchase':
        setLines([
          {
            id: '1',
            accountId: '5001',
            accountName: 'تكلفة المواد',
            accountCode: '5001',
            debitAmount: 10000,
            creditAmount: 0,
            description: 'شراء مواد نقداً',
            costCenterId: 'cc001',
            costCenterName: 'مشاريع سكنية',
            projectId: '',
            projectName: '',
            contractorId: '',
            contractorName: '',
            clientId: '',
            clientName: ''
          },
          {
            id: '2',
            accountId: '1001',
            accountName: 'النقدية',
            accountCode: '1001',
            debitAmount: 0,
            creditAmount: 10000,
            description: 'دفع نقدي',
            costCenterId: '',
            costCenterName: '',
            projectId: '',
            projectName: '',
            contractorId: '',
            contractorName: '',
            clientId: '',
            clientName: ''
          }
        ]);
        setFormData({
          ...formData,
          description: 'شراء مواد نقداً',
          reference: 'CASH-001'
        });
        break;
      
      case 'client-payment':
        setLines([
          {
            id: '1',
            accountId: '1001',
            accountName: 'النقدية',
            accountCode: '1001',
            debitAmount: 50000,
            creditAmount: 0,
            description: 'تحصيل من العميل',
            costCenterId: '',
            costCenterName: '',
            projectId: '',
            projectName: '',
            contractorId: '',
            contractorName: '',
            clientId: '',
            clientName: ''
          },
          {
            id: '2',
            accountId: '1002',
            accountName: 'العملاء',
            accountCode: '1002',
            debitAmount: 0,
            creditAmount: 50000,
            description: 'تحصيل مستحقات',
            costCenterId: '',
            costCenterName: '',
            projectId: '',
            projectName: '',
            contractorId: '',
            contractorName: '',
            clientId: '',
            clientName: ''
          }
        ]);
        setFormData({
          ...formData,
          description: 'تحصيل مستحقات من العميل',
          reference: 'REC-001'
        });
        break;
      
      case 'contractor-payment':
        setLines([
          {
            id: '1',
            accountId: '5002',
            accountName: 'تكلفة العمالة',
            accountCode: '5002',
            debitAmount: 25000,
            creditAmount: 0,
            description: 'دفع للمقاول',
            costCenterId: 'cc001',
            costCenterName: 'مشاريع سكنية',
            projectId: '',
            projectName: '',
            contractorId: '',
            contractorName: '',
            clientId: '',
            clientName: ''
          },
          {
            id: '2',
            accountId: '1001',
            accountName: 'النقدية',
            accountCode: '1001',
            debitAmount: 0,
            creditAmount: 25000,
            description: 'دفع نقدي للمقاول',
            costCenterId: '',
            costCenterName: '',
            projectId: '',
            projectName: '',
            contractorId: '',
            contractorName: '',
            clientId: '',
            clientName: ''
          }
        ]);
        setFormData({
          ...formData,
          description: 'دفع مستحقات مقاول',
          reference: 'PAY-001'
        });
        break;
      
      case 'depreciation':
        setLines([
          {
            id: '1',
            accountId: '5005',
            accountName: 'مصاريف إهلاك',
            accountCode: '5005',
            debitAmount: 5000,
            creditAmount: 0,
            description: 'إهلاك شهري للمعدات',
            costCenterId: 'cc001',
            costCenterName: 'مشاريع سكنية',
            projectId: '',
            projectName: '',
            contractorId: '',
            contractorName: '',
            clientId: '',
            clientName: ''
          },
          {
            id: '2',
            accountId: '1005',
            accountName: 'مجمع إهلاك المعدات',
            accountCode: '1005',
            debitAmount: 0,
            creditAmount: 5000,
            description: 'مجمع إهلاك المعدات',
            costCenterId: '',
            costCenterName: '',
            projectId: '',
            projectName: '',
            contractorId: '',
            contractorName: '',
            clientId: '',
            clientName: ''
          }
        ]);
        setFormData({
          ...formData,
          description: 'قيد إهلاك شهري للمعدات',
          reference: 'DEP-001'
        });
        break;
    }
  };

  const getAccountClassificationColor = (accountId: string) => {
    const account = mockAccounts.find(acc => acc.id === accountId);
    if (!account) return 'text-gray-500';
    
    switch (account.classification) {
      case 'assets': return 'text-blue-600';
      case 'liabilities': return 'text-red-600';
      case 'equity': return 'text-green-600';
      case 'revenues': return 'text-purple-600';
      case 'expenses': return 'text-orange-600';
      default: return 'text-gray-500';
    }
  };

  const getAccountNormalBalance = (accountId: string) => {
    const account = mockAccounts.find(acc => acc.id === accountId);
    return account?.normalBalance || 'debit';
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Entry Header */}
      <div className="bg-blue-50 p-4 rounded-lg">
        <h4 className="font-medium text-blue-900 mb-3">معلومات القيد</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField
            label="التاريخ"
            type="date"
            value={formData.date}
            onChange={(value) => setFormData({ ...formData, date: value as string })}
            required
          />
          <FormField
            label="المرجع"
            value={formData.reference}
            onChange={(value) => setFormData({ ...formData, reference: value as string })}
            placeholder="رقم الفاتورة، رقم الشيك، إلخ"
          />
          <FormField
            label="حالة القيد"
            type="select"
            value={formData.status}
            onChange={(value) => setFormData({ ...formData, status: value as JournalEntry['status'] })}
            options={statusOptions}
            required
          />
        </div>

        <div className="mt-4">
          <FormField
            label="وصف القيد"
            type="textarea"
            value={formData.description}
            onChange={(value) => setFormData({ ...formData, description: value as string })}
            placeholder="وصف مختصر للعملية المحاسبية..."
            required
          />
        </div>
      </div>

      {/* Quick Templates */}
      <div className="bg-green-50 p-4 rounded-lg">
        <h4 className="font-medium text-green-900 mb-3">قوالب سريعة</h4>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => applyTemplate('cash-purchase')}
            className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm"
          >
            شراء نقدي
          </button>
          <button
            type="button"
            onClick={() => applyTemplate('client-payment')}
            className="px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm"
          >
            تحصيل من عميل
          </button>
          <button
            type="button"
            onClick={() => applyTemplate('contractor-payment')}
            className="px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm"
          >
            دفع لمقاول
          </button>
          <button
            type="button"
            onClick={() => applyTemplate('depreciation')}
            className="px-3 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-sm"
          >
            قيد إهلاك
          </button>
        </div>
      </div>

      {/* Journal Entry Lines */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h4 className="text-lg font-medium text-gray-900">بنود القيد</h4>
          <button
            type="button"
            onClick={addLine}
            className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm flex items-center space-x-1"
          >
            <Plus className="h-3 w-3" />
            <span>إضافة سطر</span>
          </button>
        </div>

        <div className="space-y-4">
          {lines.map((line, index) => (
            <div key={line.id} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
              <div className="flex justify-between items-center mb-4">
                <h5 className="font-medium text-gray-900">السطر {index + 1}</h5>
                <div className="flex items-center space-x-2">
                  <span className={`text-sm font-medium ${getAccountClassificationColor(line.accountId)}`}>
                    {line.accountName && `${line.accountCode} - ${line.accountName}`}
                  </span>
                  {lines.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeLine(line.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Account Selection */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <Building2 className="h-4 w-4 inline mr-1" />
                    الحساب *
                  </label>
                  <select
                    value={line.accountId}
                    onChange={(e) => updateLine(line.id, 'accountId', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">اختر الحساب</option>
                    <optgroup label="الأصول">
                      {mockAccounts.filter(acc => acc.classification === 'assets').map(option => (
                        <option key={option.id} value={option.id}>{option.code} - {option.name}</option>
                      ))}
                    </optgroup>
                    <optgroup label="الخصوم">
                      {mockAccounts.filter(acc => acc.classification === 'liabilities').map(option => (
                        <option key={option.id} value={option.id}>{option.code} - {option.name}</option>
                      ))}
                    </optgroup>
                    <optgroup label="حقوق الملكية">
                      {mockAccounts.filter(acc => acc.classification === 'equity').map(option => (
                        <option key={option.id} value={option.id}>{option.code} - {option.name}</option>
                      ))}
                    </optgroup>
                    <optgroup label="الإيرادات">
                      {mockAccounts.filter(acc => acc.classification === 'revenues').map(option => (
                        <option key={option.id} value={option.id}>{option.code} - {option.name}</option>
                      ))}
                    </optgroup>
                    <optgroup label="المصروفات">
                      {mockAccounts.filter(acc => acc.classification === 'expenses').map(option => (
                        <option key={option.id} value={option.id}>{option.code} - {option.name}</option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">وصف السطر *</label>
                  <input
                    type="text"
                    value={line.description}
                    onChange={(e) => updateLine(line.id, 'description', e.target.value)}
                    placeholder="وصف تفصيلي للعملية..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              {/* Debit and Credit Amounts */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <DollarSign className="h-4 w-4 inline mr-1 text-blue-600" />
                    المدين
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={line.debitAmount || ''}
                    onChange={(e) => updateLine(line.id, 'debitAmount', Number(e.target.value) || 0)}
                    placeholder="0.00"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <DollarSign className="h-4 w-4 inline mr-1 text-green-600" />
                    الدائن
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={line.creditAmount || ''}
                    onChange={(e) => updateLine(line.id, 'creditAmount', Number(e.target.value) || 0)}
                    placeholder="0.00"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">فحص الرصيد</label>
                  <div className="px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg text-sm">
                    {line.debitAmount > 0 && line.creditAmount > 0 ? (
                      <span className="text-red-600 flex items-center">
                        <AlertCircle className="h-4 w-4 mr-1" />
                        خطأ: مدين ودائن معاً
                      </span>
                    ) : line.debitAmount > 0 ? (
                      <span className="text-blue-600">مدين: ${line.debitAmount.toLocaleString()}</span>
                    ) : line.creditAmount > 0 ? (
                      <span className="text-green-600">دائن: ${line.creditAmount.toLocaleString()}</span>
                    ) : (
                      <span className="text-gray-500">لا يوجد مبلغ</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Cost Center and Project Assignment */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <Calculator className="h-4 w-4 inline mr-1" />
                    مركز التكلفة
                  </label>
                  <select
                    value={line.costCenterId || ''}
                    onChange={(e) => updateLine(line.id, 'costCenterId', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">اختر مركز التكلفة</option>
                    {costCenterOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <FileText className="h-4 w-4 inline mr-1" />
                    المشروع
                  </label>
                  <select
                    value={line.projectId || ''}
                    onChange={(e) => updateLine(line.id, 'projectId', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">اختر المشروع</option>
                    {projectOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Contractor/Client Selection */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <Users className="h-4 w-4 inline mr-1" />
                    المقاول (اختياري)
                  </label>
                  <select
                    value={line.contractorId || ''}
                    onChange={(e) => updateLine(line.id, 'contractorId', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">اختر المقاول</option>
                    {contractorOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <Building2 className="h-4 w-4 inline mr-1" />
                    العميل (اختياري)
                  </label>
                  <select
                    value={line.clientId || ''}
                    onChange={(e) => updateLine(line.id, 'clientId', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">اختر العميل</option>
                    {clientOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Line Summary */}
              <div className="mt-3 p-3 bg-white rounded-lg border border-gray-200">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div>
                    <span className="text-gray-600">مركز التكلفة:</span>
                    <span className="ml-1 font-medium text-gray-900">
                      {line.costCenterName || 'غير محدد'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">المشروع:</span>
                    <span className="ml-1 font-medium text-gray-900">
                      {line.projectName || 'غير محدد'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">الطرف الثالث:</span>
                    <span className="ml-1 font-medium text-gray-900">
                      {line.contractorName || line.clientName || 'غير محدد'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Balance Summary */}
      <div className="bg-purple-50 p-4 rounded-lg">
        <div className="flex justify-between items-center mb-3">
          <h4 className="font-medium text-purple-900">ملخص توازن القيد</h4>
          {isBalanced ? (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
              ✓ متوازن
            </span>
          ) : (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
              <AlertCircle className="h-4 w-4 mr-1" />
              غير متوازن
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-purple-700 font-medium">إجمالي المدين:</span>
            <span className="ml-2 font-bold text-blue-900">${totalDebits.toLocaleString()}</span>
          </div>
          <div>
            <span className="text-purple-700 font-medium">إجمالي الدائن:</span>
            <span className="ml-2 font-bold text-green-900">${totalCredits.toLocaleString()}</span>
          </div>
          <div>
            <span className="text-purple-700 font-medium">الفرق:</span>
            <span className={`ml-2 font-bold ${Math.abs(totalDebits - totalCredits) === 0 ? 'text-green-900' : 'text-red-900'}`}>
              ${Math.abs(totalDebits - totalCredits).toLocaleString()}
            </span>
          </div>
        </div>
        
        {!isBalanced && totalDebits > 0 && totalCredits > 0 && (
          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700">
              ⚠️ القيد غير متوازن. يجب أن يكون إجمالي المدين مساوياً لإجمالي الدائن.
            </p>
          </div>
        )}
      </div>

      {/* Posting Impact Preview */}
      {formData.status === 'posted' && isBalanced && (
        <div className="bg-yellow-50 p-4 rounded-lg">
          <h4 className="font-medium text-yellow-900 mb-2">تأثير الترحيل على القوائم المالية</h4>
          <div className="text-sm text-yellow-800 space-y-1">
            <p>• سيتم تحديث أرصدة الحسابات المختارة</p>
            <p>• سيظهر التأثير في ميزان المراجعة</p>
            <p>• سيتم تحديث قائمة الدخل وقائمة المركز المالي</p>
            <p>• سيتم ربط القيد بمراكز التكلفة والمشاريع المحددة</p>
          </div>
        </div>
      )}

      {/* Form Actions */}
      <div className="flex justify-end space-x-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
        >
          إلغاء
        </button>
        <button
          type="submit"
          disabled={!isBalanced}
          className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2 ${
            isBalanced
              ? 'bg-blue-600 hover:bg-blue-700 text-white'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          <Save className="h-4 w-4" />
          <span>{entry ? 'تحديث القيد' : 'إنشاء القيد'}</span>
        </button>
      </div>
    </form>
  );
};

export default JournalEntryForm;