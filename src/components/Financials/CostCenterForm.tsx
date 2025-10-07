import React, { useState } from 'react';
import { CostCenter } from '../../types';
import { mockClients, mockProjects } from '../../data/mockData';
import FormField from '../Common/FormField';
import { Building2, Users, FolderOpen, Calculator } from 'lucide-react';

interface CostCenterFormProps {
  costCenter?: CostCenter;
  onSubmit: (costCenter: Omit<CostCenter, 'id' | 'createdDate' | 'totalCosts' | 'totalRevenues' | 'netResult' | 'transactions'>) => void;
  onCancel: () => void;
}

const CostCenterForm: React.FC<CostCenterFormProps> = ({ costCenter, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    code: costCenter?.code || '',
    name: costCenter?.name || '',
    description: costCenter?.description || '',
    clientId: costCenter?.clientId || '',
    clientName: costCenter?.clientName || '',
    projectId: costCenter?.projectId || '',
    projectName: costCenter?.projectName || '',
    isActive: costCenter?.isActive ?? true
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const clientOptions = mockClients.map(client => ({
    value: client.id,
    label: `${client.clientNumber} - ${client.name}`
  }));

  const projectOptions = mockProjects.map(project => ({
    value: project.id,
    label: project.name
  }));

  const statusOptions = [
    { value: 'true', label: 'نشط' },
    { value: 'false', label: 'غير نشط' }
  ];

  const handleClientChange = (clientId: string) => {
    const client = mockClients.find(c => c.id === clientId);
    setFormData({
      ...formData,
      clientId,
      clientName: client ? client.name : '',
      // Clear project when client changes
      projectId: '',
      projectName: ''
    });
  };

  const handleProjectChange = (projectId: string) => {
    const project = mockProjects.find(p => p.id === projectId);
    if (project) {
      // Auto-populate client from project
      setFormData({
        ...formData,
        projectId,
        projectName: project.name,
        clientId: project.clientId,
        clientName: project.clientName
      });
    }
  };

  // Auto-generate cost center code
  const generateCode = () => {
    if (formData.name && !costCenter) {
      const prefix = 'CC';
      const number = String(Math.floor(Math.random() * 900) + 100);
      setFormData({
        ...formData,
        code: `${prefix}${number}`
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <div className="bg-blue-50 p-4 rounded-lg">
        <h4 className="font-medium text-blue-900 mb-3 flex items-center">
          <Calculator className="h-5 w-5 mr-2" />
          معلومات مركز التكلفة الأساسية
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex space-x-2">
            <FormField
              label="رمز مركز التكلفة"
              value={formData.code}
              onChange={(value) => setFormData({ ...formData, code: value as string })}
              placeholder="CC001"
              required
              className="flex-1"
            />
            <button
              type="button"
              onClick={generateCode}
              className="mt-6 px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm"
            >
              توليد
            </button>
          </div>
          <FormField
            label="اسم مركز التكلفة"
            value={formData.name}
            onChange={(value) => setFormData({ ...formData, name: value as string })}
            placeholder="مثال: مشاريع سكنية"
            required
          />
        </div>

        <FormField
          label="الوصف"
          type="textarea"
          value={formData.description}
          onChange={(value) => setFormData({ ...formData, description: value as string })}
          placeholder="وصف تفصيلي لمركز التكلفة ونشاطه..."
        />

        <FormField
          label="الحالة"
          type="select"
          value={formData.isActive.toString()}
          onChange={(value) => setFormData({ ...formData, isActive: value === 'true' })}
          options={statusOptions}
          required
        />
      </div>

      {/* Client and Project Assignment */}
      <div className="bg-green-50 p-4 rounded-lg">
        <h4 className="font-medium text-green-900 mb-3 flex items-center">
          <Building2 className="h-5 w-5 mr-2" />
          ربط العميل والمشروع
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <FormField
              label="العميل (اختياري)"
              type="select"
              value={formData.clientId}
              onChange={(value) => handleClientChange(value as string)}
              options={clientOptions}
            />
            {formData.clientName && (
              <div className="mt-2 p-2 bg-white rounded border border-green-200">
                <div className="flex items-center text-sm text-green-800">
                  <Users className="h-4 w-4 mr-1" />
                  <span>العميل المحدد: {formData.clientName}</span>
                </div>
              </div>
            )}
          </div>

          <div>
            <FormField
              label="المشروع (اختياري)"
              type="select"
              value={formData.projectId}
              onChange={(value) => handleProjectChange(value as string)}
              options={projectOptions}
            />
            {formData.projectName && (
              <div className="mt-2 p-2 bg-white rounded border border-green-200">
                <div className="flex items-center text-sm text-green-800">
                  <FolderOpen className="h-4 w-4 mr-1" />
                  <span>المشروع المحدد: {formData.projectName}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 p-3 bg-white rounded-lg border border-green-200">
          <h5 className="text-sm font-medium text-green-800 mb-2">ملاحظات مهمة:</h5>
          <div className="text-xs text-green-700 space-y-1">
            <p>• يمكن ربط مركز التكلفة بعميل محدد لتتبع تكاليف جميع مشاريعه</p>
            <p>• يمكن ربطه بمشروع محدد لتتبع تكاليف هذا المشروع فقط</p>
            <p>• عند اختيار مشروع، سيتم ربط العميل تلقائياً</p>
            <p>• يمكن ترك الحقول فارغة لإنشاء مركز تكلفة عام</p>
          </div>
        </div>
      </div>

      {/* Cost Center Preview */}
      <div className="bg-purple-50 p-4 rounded-lg">
        <h4 className="font-medium text-purple-900 mb-2">معاينة مركز التكلفة</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-purple-700 font-medium">الرمز:</span>
            <span className="ml-2 text-purple-900 font-mono bg-purple-100 px-2 py-1 rounded">
              {formData.code || 'غير محدد'}
            </span>
          </div>
          <div>
            <span className="text-purple-700 font-medium">الاسم:</span>
            <span className="ml-2 text-purple-900">{formData.name || 'غير محدد'}</span>
          </div>
          <div>
            <span className="text-purple-700 font-medium">النطاق:</span>
            <span className="ml-2 text-purple-900">
              {formData.projectName ? `مشروع: ${formData.projectName}` :
               formData.clientName ? `عميل: ${formData.clientName}` : 'عام'}
            </span>
          </div>
          <div>
            <span className="text-purple-700 font-medium">الحالة:</span>
            <span className={`ml-2 px-2 py-1 rounded text-xs font-medium ${
              formData.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {formData.isActive ? 'نشط' : 'غير نشط'}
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
          إلغاء
        </button>
        <button
          type="submit"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center space-x-2"
        >
          <Calculator className="h-4 w-4" />
          <span>{costCenter ? 'تحديث مركز التكلفة' : 'إنشاء مركز التكلفة'}</span>
        </button>
      </div>
    </form>
  );
};

export default CostCenterForm;