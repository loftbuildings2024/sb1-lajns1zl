import React, { useState } from 'react';
import { Project, BudgetItem, Service, Material, ProjectPayment, ProjectPhase, ProjectTask, TaskMaterial } from '../../types';
import { mockClients, mockServices, mockMaterials, mockContractors } from '../../data/mockData';
import FormField from '../Common/FormField';
import { Plus, Trash2, FolderOpen, Calendar, DollarSign, CheckCircle, Clock, Zap } from 'lucide-react';

interface ProjectFormProps {
  project?: Project;
  onSubmit: (project: Omit<Project, 'id'>) => void;
  onCancel: () => void;
}

const ProjectForm: React.FC<ProjectFormProps> = ({ project, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: project?.name || '',
    clientId: project?.clientId || '',
    contractorId: project?.contractorId || '',
    status: project?.status || 'planning',
    startDate: project?.startDate || '',
    endDate: project?.endDate || '',
    estimatedBudget: project?.estimatedBudget || 0,
    actualCost: project?.actualCost || 0,
    profitMargin: project?.profitMargin || 15,
    description: project?.description || ''
  });

  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>(project?.budgetItems || []);
  const [payments, setPayments] = useState<ProjectPayment[]>(project?.payments || []);

  const clientOptions = mockClients.map(client => ({
    value: client.id,
    label: `${client.name} (${client.clientNumber})`
  }));

  const contractorOptions = mockContractors.map(contractor => ({
    value: contractor.id,
    label: `${contractor.name} (${contractor.contractorNumber})`
  }));

  const statusOptions = [
    { value: 'planning', label: 'Planning' },
    { value: 'active', label: 'Active' },
    { value: 'completed', label: 'Completed' },
    { value: 'on-hold', label: 'On Hold' }
  ];

  const serviceOptions = mockServices.map(service => ({
    value: service.id,
    label: `${service.name} - $${service.unitCost}/${service.unit}`
  }));

  const materialOptions = mockMaterials.map(material => ({
    value: material.id,
    label: `${material.name} - $${material.unitCost}/${material.unit}`
  }));

  // Auto-generate phases, tasks, and payments
  const generateDefaultPhases = (projectId: string, startDate: string, endDate: string, totalBudget: number): ProjectPhase[] => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const totalDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    
    const phases: ProjectPhase[] = [
      {
        id: `phase-1-${Date.now()}`,
        projectId,
        name: 'تحضير الموقع',
        description: 'مسح الأرض وتجهيز الموقع للبناء',
        order: 1,
        status: 'not-started',
        estimatedStartDate: startDate,
        estimatedEndDate: new Date(start.getTime() + (totalDays * 0.2 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
        estimatedCost: totalBudget * 0.15,
        actualCost: 0,
        estimatedDuration: Math.ceil(totalDays * 0.2),
        progress: 0,
        dependencies: [],
        tasks: []
      },
      {
        id: `phase-2-${Date.now()}`,
        projectId,
        name: 'أعمال الأساسات',
        description: 'حفر وصب الأساسات الخرسانية',
        order: 2,
        status: 'not-started',
        estimatedStartDate: new Date(start.getTime() + (totalDays * 0.2 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
        estimatedEndDate: new Date(start.getTime() + (totalDays * 0.5 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
        estimatedCost: totalBudget * 0.30,
        actualCost: 0,
        estimatedDuration: Math.ceil(totalDays * 0.3),
        progress: 0,
        dependencies: [`phase-1-${Date.now()}`],
        tasks: []
      },
      {
        id: `phase-3-${Date.now()}`,
        projectId,
        name: 'الأعمال الإنشائية',
        description: 'بناء الهيكل الرئيسي والجدران',
        order: 3,
        status: 'not-started',
        estimatedStartDate: new Date(start.getTime() + (totalDays * 0.5 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
        estimatedEndDate: new Date(start.getTime() + (totalDays * 0.85 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
        estimatedCost: totalBudget * 0.40,
        actualCost: 0,
        estimatedDuration: Math.ceil(totalDays * 0.35),
        progress: 0,
        dependencies: [`phase-2-${Date.now()}`],
        tasks: []
      },
      {
        id: `phase-4-${Date.now()}`,
        projectId,
        name: 'أعمال التشطيب',
        description: 'التشطيبات النهائية والتسليم',
        order: 4,
        status: 'not-started',
        estimatedStartDate: new Date(start.getTime() + (totalDays * 0.85 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
        estimatedEndDate: endDate,
        estimatedCost: totalBudget * 0.15,
        actualCost: 0,
        estimatedDuration: Math.ceil(totalDays * 0.15),
        progress: 0,
        dependencies: [`phase-3-${Date.now()}`],
        tasks: []
      }
    ];

    // Add tasks to each phase
    phases[0].tasks = [
      {
        id: `task-1-${Date.now()}`,
        phaseId: phases[0].id,
        name: 'مسح الأرض وتحديد الحدود',
        description: 'مسح مساحي دقيق وتحديد حدود الأرض',
        status: 'not-started',
        priority: 'high',
        estimatedStartDate: phases[0].estimatedStartDate,
        estimatedEndDate: new Date(new Date(phases[0].estimatedStartDate).getTime() + (10 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
        estimatedHours: 80,
        estimatedCost: 15000,
        actualCost: 0,
        progress: 0,
        category: 'labor',
        dependencies: [],
        materials: []
      },
      {
        id: `task-2-${Date.now()}`,
        phaseId: phases[0].id,
        name: 'تنظيف وتحضير الموقع',
        description: 'إزالة الأشجار والحطام وتسوية الأرض',
        status: 'not-started',
        priority: 'high',
        estimatedStartDate: new Date(new Date(phases[0].estimatedStartDate).getTime() + (10 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
        estimatedEndDate: phases[0].estimatedEndDate,
        estimatedHours: 120,
        estimatedCost: phases[0].estimatedCost - 15000,
        actualCost: 0,
        progress: 0,
        category: 'equipment',
        dependencies: [`task-1-${Date.now()}`],
        materials: []
      }
    ];

    phases[1].tasks = [
      {
        id: `task-3-${Date.now()}`,
        phaseId: phases[1].id,
        name: 'حفر الأساسات',
        description: 'حفر الأساسات حسب المخططات المعمارية',
        status: 'not-started',
        priority: 'critical',
        estimatedStartDate: phases[1].estimatedStartDate,
        estimatedEndDate: new Date(new Date(phases[1].estimatedStartDate).getTime() + (15 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
        estimatedHours: 100,
        estimatedCost: phases[1].estimatedCost * 0.4,
        actualCost: 0,
        progress: 0,
        category: 'equipment',
        dependencies: [],
        materials: []
      },
      {
        id: `task-4-${Date.now()}`,
        phaseId: phases[1].id,
        name: 'صب الخرسانة',
        description: 'صب خرسانة الأساسات والقواعد',
        status: 'not-started',
        priority: 'critical',
        estimatedStartDate: new Date(new Date(phases[1].estimatedStartDate).getTime() + (15 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
        estimatedEndDate: phases[1].estimatedEndDate,
        estimatedHours: 150,
        estimatedCost: phases[1].estimatedCost * 0.6,
        actualCost: 0,
        progress: 0,
        category: 'material',
        dependencies: [`task-3-${Date.now()}`],
        materials: []
      }
    ];

    phases[2].tasks = [
      {
        id: `task-5-${Date.now()}`,
        phaseId: phases[2].id,
        name: 'تركيب الهيكل المعدني',
        description: 'تركيب الأعمدة والكمرات المعدنية',
        status: 'not-started',
        priority: 'high',
        estimatedStartDate: phases[2].estimatedStartDate,
        estimatedEndDate: new Date(new Date(phases[2].estimatedStartDate).getTime() + (25 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
        estimatedHours: 200,
        estimatedCost: phases[2].estimatedCost * 0.7,
        actualCost: 0,
        progress: 0,
        category: 'material',
        dependencies: [],
        materials: []
      },
      {
        id: `task-6-${Date.now()}`,
        phaseId: phases[2].id,
        name: 'التركيبات الكهربائية',
        description: 'تمديد الكابلات وتركيب اللوحات الكهربائية',
        status: 'not-started',
        priority: 'medium',
        estimatedStartDate: new Date(new Date(phases[2].estimatedStartDate).getTime() + (20 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
        estimatedEndDate: phases[2].estimatedEndDate,
        estimatedHours: 120,
        estimatedCost: phases[2].estimatedCost * 0.3,
        actualCost: 0,
        progress: 0,
        category: 'labor',
        dependencies: [`task-5-${Date.now()}`],
        materials: []
      }
    ];

    phases[3].tasks = [
      {
        id: `task-7-${Date.now()}`,
        phaseId: phases[3].id,
        name: 'الفحص النهائي والتسليم',
        description: 'فحص شامل للمشروع وإعداد التسليم',
        status: 'not-started',
        priority: 'high',
        estimatedStartDate: phases[3].estimatedStartDate,
        estimatedEndDate: phases[3].estimatedEndDate,
        estimatedHours: 40,
        estimatedCost: phases[3].estimatedCost,
        actualCost: 0,
        progress: 0,
        category: 'overhead',
        dependencies: [],
        materials: []
      }
    ];

    return phases;
  };

  const generateDefaultPayments = (totalPrice: number, startDate: string, endDate: string): ProjectPayment[] => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const totalDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    
    return [
      {
        id: `payment-1-${Date.now()}`,
        projectId: '',
        amount: totalPrice * 0.20,
        dueDate: startDate,
        status: 'due',
        description: 'دفعة البداية - 20% من قيمة المشروع',
        paymentMethod: 'bank'
      },
      {
        id: `payment-2-${Date.now()}`,
        projectId: '',
        amount: totalPrice * 0.30,
        dueDate: new Date(start.getTime() + (totalDays * 0.3 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
        status: 'due',
        description: 'دفعة الأساسات - 30% عند إنجاز الأساسات',
        paymentMethod: 'bank'
      },
      {
        id: `payment-3-${Date.now()}`,
        projectId: '',
        amount: totalPrice * 0.35,
        dueDate: new Date(start.getTime() + (totalDays * 0.7 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
        status: 'due',
        description: 'دفعة الهيكل - 35% عند إنجاز الهيكل الإنشائي',
        paymentMethod: 'bank'
      },
      {
        id: `payment-4-${Date.now()}`,
        projectId: '',
        amount: totalPrice * 0.15,
        dueDate: endDate,
        status: 'due',
        description: 'الدفعة النهائية - 15% عند التسليم النهائي',
        paymentMethod: 'bank'
      }
    ];
  };

  const calculateTotalPrice = () => {
    const budget = calculateEstimatedBudget();
    const margin = formData.profitMargin || 0;
    return budget + (budget * margin / 100);
  };

  const calculateEstimatedBudget = () => {
    return budgetItems.reduce((sum, item) => sum + item.estimatedCost, 0);
  };

  const addBudgetItem = (type: 'material' | 'service') => {
    const newItem: BudgetItem = {
      id: Date.now().toString(),
      type,
      itemId: '',
      itemName: '',
      estimatedQuantity: 0,
      estimatedCost: 0,
      actualQuantity: 0,
      actualCost: 0
    };
    setBudgetItems([...budgetItems, newItem]);
  };

  const updateBudgetItem = (index: number, field: keyof BudgetItem, value: any) => {
    const updatedItems = [...budgetItems];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    
    if (field === 'itemId') {
      const item = updatedItems[index].type === 'service' 
        ? mockServices.find(s => s.id === value)
        : mockMaterials.find(m => m.id === value);
      
      if (item) {
        updatedItems[index].itemName = item.name;
        updatedItems[index].estimatedCost = updatedItems[index].estimatedQuantity * item.unitCost;
      }
    }
    
    if (field === 'estimatedQuantity') {
      const item = updatedItems[index].type === 'service' 
        ? mockServices.find(s => s.id === updatedItems[index].itemId)
        : mockMaterials.find(m => m.id === updatedItems[index].itemId);
      
      if (item) {
        updatedItems[index].estimatedCost = value * item.unitCost;
      }
    }
    
    setBudgetItems(updatedItems);
  };

  const removeBudgetItem = (index: number) => {
    setBudgetItems(budgetItems.filter((_, i) => i !== index));
  };

  const addPayment = () => {
    const newPayment: ProjectPayment = {
      id: Date.now().toString(),
      projectId: project?.id || '',
      amount: 0,
      dueDate: '',
      status: 'due',
      description: ''
    };
    setPayments([...payments, newPayment]);
  };

  const updatePayment = (index: number, field: keyof ProjectPayment, value: any) => {
    const updatedPayments = [...payments];
    updatedPayments[index] = { ...updatedPayments[index], [field]: value };
    setPayments(updatedPayments);
  };

  const removePayment = (index: number) => {
    setPayments(payments.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const selectedClient = mockClients.find(c => c.id === formData.clientId);
    const selectedContractor = mockContractors.find(c => c.id === formData.contractorId);
    
    if (!selectedClient) return;

    const estimatedBudget = calculateEstimatedBudget();
    const totalPrice = calculateTotalPrice();
    
    // Generate default phases, tasks, and payments if this is a new project
    const defaultPhases = !project ? generateDefaultPhases('temp-id', formData.startDate, formData.endDate || '', estimatedBudget) : project.phases;
    const defaultPayments = !project && payments.length === 0 ? generateDefaultPayments(totalPrice, formData.startDate, formData.endDate || '') : payments;

    const projectData = {
      ...formData,
      clientName: selectedClient.name,
      clientNumber: selectedClient.clientNumber,
      contractorName: selectedContractor?.name,
      contractorNumber: selectedContractor?.contractorNumber,
      estimatedBudget,
      totalPrice,
      budgetItems,
      payments: defaultPayments,
      phases: defaultPhases,
      overallProgress: 0
    };
    
    onSubmit(projectData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Auto-Generation Notice */}
      <div className="bg-gradient-to-r from-blue-50 to-green-50 p-6 rounded-xl border border-blue-200">
        <div className="flex items-center space-x-3 mb-3">
          <Zap className="h-6 w-6 text-blue-600" />
          <h3 className="text-lg font-semibold text-blue-900">نظام التوليد التلقائي المتقدم</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-green-800">4 مراحل أساسية موزعة زمنياً</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-green-800">7 مهام أساسية مع التبعيات</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-green-800">4 دفعات مالية مجدولة</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-blue-600" />
              <span className="text-blue-800">تدفقات نقدية تلقائية</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-blue-600" />
              <span className="text-blue-800">تحليل مالي فوري</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-blue-600" />
              <span className="text-blue-800">تنبيهات ذكية</span>
            </div>
          </div>
        </div>
      </div>

      {/* Basic Information */}
      <div className="space-y-4">
        <h4 className="font-medium text-gray-900">المعلومات الأساسية</h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            label="اسم المشروع"
            value={formData.name}
            onChange={(value) => setFormData({ ...formData, name: value as string })}
            placeholder="مثال: مجمع سكني الواحة"
            required
          />
          <FormField
            label="حالة المشروع"
            type="select"
            value={formData.status}
            onChange={(value) => setFormData({ ...formData, status: value as Project['status'] })}
            options={statusOptions}
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            label="العميل"
            type="select"
            value={formData.clientId}
            onChange={(value) => setFormData({ ...formData, clientId: value as string })}
            options={clientOptions}
            required
          />
          <FormField
            label="المقاول (اختياري)"
            type="select"
            value={formData.contractorId}
            onChange={(value) => setFormData({ ...formData, contractorId: value as string })}
            options={contractorOptions}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField
            label="تاريخ البداية"
            type="date"
            value={formData.startDate}
            onChange={(value) => setFormData({ ...formData, startDate: value as string })}
            required
          />
          <FormField
            label="تاريخ النهاية"
            type="date"
            value={formData.endDate}
            onChange={(value) => setFormData({ ...formData, endDate: value as string })}
          />
          <FormField
            label="هامش الربح (%)"
            type="number"
            value={formData.profitMargin}
            onChange={(value) => setFormData({ ...formData, profitMargin: value as number })}
            placeholder="مثال: 15"
            required
          />
        </div>

        <FormField
          label="وصف المشروع"
          type="textarea"
          value={formData.description}
          onChange={(value) => setFormData({ ...formData, description: value as string })}
          placeholder="وصف تفصيلي للمشروع ومتطلباته..."
        />
      </div>

      {/* Budget Planning */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h4 className="font-medium text-gray-900">تخطيط الميزانية</h4>
          <div className="flex space-x-2">
            <button
              type="button"
              onClick={() => addBudgetItem('material')}
              className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm flex items-center space-x-1"
            >
              <Plus className="h-3 w-3" />
              <span>إضافة مادة</span>
            </button>
            <button
              type="button"
              onClick={() => addBudgetItem('service')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg text-sm flex items-center space-x-1"
            >
              <Plus className="h-3 w-3" />
              <span>إضافة خدمة</span>
            </button>
          </div>
        </div>

        {budgetItems.length > 0 && (
          <div className="space-y-3">
            {budgetItems.map((item, index) => (
              <div key={item.id} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {item.type === 'material' ? 'المادة' : 'الخدمة'}
                    </label>
                    <select
                      value={item.itemId}
                      onChange={(e) => updateBudgetItem(index, 'itemId', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="">اختر {item.type === 'material' ? 'المادة' : 'الخدمة'}</option>
                      {(item.type === 'service' ? serviceOptions : materialOptions).map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">الكمية</label>
                    <input
                      type="number"
                      value={item.estimatedQuantity}
                      onChange={(e) => updateBudgetItem(index, 'estimatedQuantity', Number(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">التكلفة المقدرة</label>
                    <div className="px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg text-gray-900 font-medium">
                      ${item.estimatedCost.toLocaleString()}
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">التكلفة الفعلية</label>
                    <input
                      type="number"
                      value={item.actualCost}
                      onChange={(e) => updateBudgetItem(index, 'actualCost', Number(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={() => removeBudgetItem(index)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Budget Summary */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-xl border border-blue-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <label className="block text-sm font-medium text-blue-700">الميزانية المقدرة</label>
              <p className="text-2xl font-bold text-blue-900">${calculateEstimatedBudget().toLocaleString()}</p>
            </div>
            <div className="text-center">
              <label className="block text-sm font-medium text-green-700">هامش الربح ({formData.profitMargin}%)</label>
              <p className="text-2xl font-bold text-green-900">
                ${(calculateEstimatedBudget() * formData.profitMargin / 100).toLocaleString()}
              </p>
            </div>
            <div className="text-center">
              <label className="block text-sm font-medium text-purple-700">إجمالي السعر</label>
              <p className="text-2xl font-bold text-purple-900">${calculateTotalPrice().toLocaleString()}</p>
            </div>
          </div>
          
          <div className="mt-4 p-4 bg-white rounded-lg border border-blue-200">
            <h5 className="text-sm font-medium text-blue-800 mb-3">🚀 الميزات التلقائية المفعلة:</h5>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-blue-700">
              <div className="space-y-1">
                <div className="flex items-center space-x-1">
                  <CheckCircle className="h-3 w-3" />
                  <span>4 مراحل أساسية</span>
                </div>
                <div className="flex items-center space-x-1">
                  <CheckCircle className="h-3 w-3" />
                  <span>7 مهام موزعة</span>
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex items-center space-x-1">
                  <CheckCircle className="h-3 w-3" />
                  <span>4 دفعات مجدولة</span>
                </div>
                <div className="flex items-center space-x-1">
                  <CheckCircle className="h-3 w-3" />
                  <span>تدفقات نقدية فورية</span>
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex items-center space-x-1">
                  <CheckCircle className="h-3 w-3" />
                  <span>تنبيهات ذكية</span>
                </div>
                <div className="flex items-center space-x-1">
                  <CheckCircle className="h-3 w-3" />
                  <span>تحليل مالي شامل</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Terms */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h4 className="font-medium text-gray-900">شروط الدفع</h4>
          <button
            type="button"
            onClick={addPayment}
            className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 rounded-lg text-sm flex items-center space-x-1"
          >
            <Plus className="h-3 w-3" />
            <span>إضافة دفعة</span>
          </button>
        </div>

        {payments.length > 0 && (
          <div className="space-y-3">
            {payments.map((payment, index) => (
              <div key={payment.id} className="border border-gray-200 rounded-lg p-4 bg-purple-50">
                <div className="grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">المبلغ</label>
                    <input
                      type="number"
                      value={payment.amount}
                      onChange={(e) => updatePayment(index, 'amount', Number(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">تاريخ الاستحقاق</label>
                    <input
                      type="date"
                      value={payment.dueDate}
                      onChange={(e) => updatePayment(index, 'dueDate', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">الحالة</label>
                    <select
                      value={payment.status}
                      onChange={(e) => updatePayment(index, 'status', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="due">مستحق</option>
                      <option value="paid">مدفوع</option>
                    </select>
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">الوصف</label>
                    <input
                      type="text"
                      value={payment.description}
                      onChange={(e) => updatePayment(index, 'description', e.target.value)}
                      placeholder="وصف الدفعة..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      required
                    />
                  </div>
                  
                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={() => removePayment(index)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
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
          <Zap className="h-4 w-4" />
          <span>{project ? 'تحديث المشروع' : 'إنشاء مشروع متكامل'}</span>
        </button>
      </div>
    </form>
  );
};

export default ProjectForm;