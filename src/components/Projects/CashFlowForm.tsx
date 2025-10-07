import React, { useState } from 'react';
import { CashFlowItem } from '../../types';
import { mockProjects } from '../../data/mockData';
import FormField from '../Common/FormField';
import { Calendar, DollarSign, TrendingUp, TrendingDown } from 'lucide-react';

interface CashFlowFormProps {
  projectId: string;
  cashFlow?: CashFlowItem;
  onSubmit: (cashFlow: Omit<CashFlowItem, 'id'>) => void;
  onCancel: () => void;
}

const CashFlowForm: React.FC<CashFlowFormProps> = ({ projectId, cashFlow, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    projectId,
    taskId: cashFlow?.taskId || '',
    phaseId: cashFlow?.phaseId || '',
    type: cashFlow?.type || 'outflow',
    category: cashFlow?.category || 'material',
    amount: cashFlow?.amount || 0,
    scheduledDate: cashFlow?.scheduledDate || '',
    actualDate: cashFlow?.actualDate || '',
    description: cashFlow?.description || '',
    status: cashFlow?.status || 'scheduled',
    paymentMethod: cashFlow?.paymentMethod || 'bank',
    reference: cashFlow?.reference || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const typeOptions = [
    { value: 'inflow', label: 'تدفق داخل (إيراد)' },
    { value: 'outflow', label: 'تدفق خارج (مصروف)' }
  ];

  const categoryOptions = [
    { value: 'payment', label: 'دفعة من العميل' },
    { value: 'material', label: 'مواد' },
    { value: 'labor', label: 'عمالة' },
    { value: 'equipment', label: 'معدات' },
    { value: 'overhead', label: 'مصاريف عامة' }
  ];

  const statusOptions = [
    { value: 'scheduled', label: 'مجدول' },
    { value: 'completed', label: 'مكتمل' },
    { value: 'overdue', label: 'متأخر' }
  ];

  const paymentMethodOptions = [
    { value: 'bank', label: 'تحويل بنكي' },
    { value: 'cash', label: 'نقداً' },
    { value: 'check', label: 'شيك' }
  ];

  // Calculate days until/since scheduled date
  const calculateDaysFromToday = () => {
    if (formData.scheduledDate) {
      const today = new Date();
      const scheduledDate = new Date(formData.scheduledDate);
      const diffTime = scheduledDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays;
    }
    return 0;
  };

  const daysFromToday = calculateDaysFromToday();

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Cash Flow Type and Category */}
      <div className="bg-blue-50 p-4 rounded-lg">
        <h4 className="font-medium text-blue-900 mb-3">نوع التدفق النقدي</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            label="نوع التدفق"
            type="select"
            value={formData.type}
            onChange={(value) => setFormData({ ...formData, type: value as CashFlowItem['type'] })}
            options={typeOptions}
            required
          />
          <FormField
            label="الفئة"
            type="select"
            value={formData.category}
            onChange={(value) => setFormData({ ...formData, category: value as CashFlowItem['category'] })}
            options={categoryOptions}
            required
          />
        </div>
      </div>

      {/* Description and Amount */}
      <div className="space-y-4">
        <FormField
          label="الوصف التفصيلي"
          type="textarea"
          value={formData.description}
          onChange={(value) => setFormData({ ...formData, description: value as string })}
          placeholder="وصف مفصل للتدفق النقدي مع ربطه بالمهام أو المراحل..."
          required
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            label="المبلغ ($)"
            type="number"
            value={formData.amount}
            onChange={(value) => setFormData({ ...formData, amount: value as number })}
            min={0}
            step={0.01}
            required
          />
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">
              نوع المبلغ <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center space-x-4 p-3 border border-gray-300 rounded-lg bg-gray-50">
              {formData.type === 'inflow' ? (
                <div className="flex items-center space-x-2 text-green-600">
                  <TrendingUp className="h-5 w-5" />
                  <span className="font-medium">إيراد متوقع</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2 text-red-600">
                  <TrendingDown className="h-5 w-5" />
                  <span className="font-medium">مصروف مخطط</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Timing Information */}
      <div className="bg-green-50 p-4 rounded-lg">
        <h4 className="font-medium text-green-900 mb-3">التوقيت والجدولة</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            label="التاريخ المجدول"
            type="date"
            value={formData.scheduledDate}
            onChange={(value) => setFormData({ ...formData, scheduledDate: value as string })}
            required
          />
          <FormField
            label="التاريخ الفعلي"
            type="date"
            value={formData.actualDate}
            onChange={(value) => setFormData({ ...formData, actualDate: value as string })}
          />
        </div>

        {/* Date Analysis */}
        {formData.scheduledDate && (
          <div className="mt-3 p-3 bg-white rounded-lg border border-green-200">
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium text-green-800">تحليل التوقيت:</span>
            </div>
            <div className="mt-2 text-sm text-green-700">
              {daysFromToday > 0 ? (
                <span>متبقي {daysFromToday} يوم على الموعد المحدد</span>
              ) : daysFromToday === 0 ? (
                <span className="font-bold text-orange-600">مستحق اليوم!</span>
              ) : (
                <span className="font-bold text-red-600">متأخر بـ {Math.abs(daysFromToday)} يوم</span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Status and Payment Details */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            label="حالة التدفق"
            type="select"
            value={formData.status}
            onChange={(value) => setFormData({ ...formData, status: value as CashFlowItem['status'] })}
            options={statusOptions}
            required
          />
          <FormField
            label="طريقة الدفع"
            type="select"
            value={formData.paymentMethod}
            onChange={(value) => setFormData({ ...formData, paymentMethod: value as CashFlowItem['paymentMethod'] })}
            options={paymentMethodOptions}
          />
        </div>

        <FormField
          label="المرجع أو رقم الفاتورة"
          value={formData.reference}
          onChange={(value) => setFormData({ ...formData, reference: value as string })}
          placeholder="رقم الفاتورة، رقم الشيك، أو أي مرجع آخر..."
        />
      </div>

      {/* Summary Preview */}
      <div className="bg-purple-50 p-4 rounded-lg">
        <h4 className="font-medium text-purple-900 mb-2">ملخص التدفق النقدي</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-purple-700 font-medium">النوع:</span>
            <span className="ml-2 text-purple-900">
              {formData.type === 'inflow' ? 'إيراد' : 'مصروف'}
            </span>
          </div>
          <div>
            <span className="text-purple-700 font-medium">المبلغ:</span>
            <span className="ml-2 text-purple-900 font-bold">${formData.amount.toLocaleString()}</span>
          </div>
          <div>
            <span className="text-purple-700 font-medium">التاريخ:</span>
            <span className="ml-2 text-purple-900">
              {formData.scheduledDate ? new Date(formData.scheduledDate).toLocaleDateString('ar-SA') : 'غير محدد'}
            </span>
          </div>
        </div>
        <div className="mt-2 text-sm text-purple-700">
          <span className="font-medium">الفئة:</span>
          <span className="ml-2">
            {formData.category === 'payment' ? 'دفعة من العميل' :
             formData.category === 'material' ? 'مواد' :
             formData.category === 'labor' ? 'عمالة' :
             formData.category === 'equipment' ? 'معدات' : 'مصاريف عامة'}
          </span>
        </div>
      </div>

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
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
        >
          {cashFlow ? 'تحديث التدفق' : 'إضافة التدفق'}
        </button>
      </div>
    </form>
  );
};

export default CashFlowForm;