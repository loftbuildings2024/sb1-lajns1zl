import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { Calendar, DollarSign, TrendingUp, TrendingDown, Plus, CreditCard as Edit, Trash2, Filter, Download, Bell, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { Project, CashFlowItem, MonthlyCashFlow } from '../../types';
import { mockProjects } from '../../data/mockData';
import Modal from '../Common/Modal';
import CashFlowForm from './CashFlowForm';

interface ProjectCashFlowProps {
  project: Project | null;
  onUpdateProject: (project: Project) => void;
}

const ProjectCashFlow: React.FC<ProjectCashFlowProps> = ({ project, onUpdateProject }) => {
  // Handle null project case
  if (!project) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">لا يوجد مشروع محدد</h3>
          <p className="text-gray-500">يرجى اختيار مشروع لعرض التدفقات النقدية الخاصة به</p>
        </div>
      </div>
    );
  }

  const [selectedPeriod, setSelectedPeriod] = useState('monthly');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedYear, setSelectedYear] = useState('2024');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCashFlow, setEditingCashFlow] = useState<CashFlowItem | null>(null);
  const [customCashFlows, setCustomCashFlows] = useState<CashFlowItem[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);

  // Generate comprehensive cash flow data
  const generateComprehensiveCashFlow = (): CashFlowItem[] => {
    const cashFlowItems: CashFlowItem[] = [];
    
    // 1. Payment milestones as inflows (الإيرادات من المدفوعات)
    if (project.payments) {
      project.payments.forEach(payment => {
        cashFlowItems.push({
          id: `payment-${payment.id}`,
          projectId: project.id,
          type: 'inflow',
          category: 'payment',
          amount: payment.amount,
          scheduledDate: payment.dueDate,
          actualDate: payment.paidDate,
          description: `دفعة من العميل: ${payment.description}`,
          status: payment.status === 'paid' ? 'completed' : 
                  new Date(payment.dueDate) < new Date() ? 'overdue' : 'scheduled',
          paymentMethod: 'bank',
          reference: `PAY-${payment.id}`
        });
      });
    }

    // 2. Budget items as outflows (المصروفات من بنود الميزانية)
    if (project.budgetItems) {
      project.budgetItems.forEach((item, index) => {
        const scheduledDate = new Date(project.startDate);
        scheduledDate.setMonth(scheduledDate.getMonth() + Math.floor(index / 2));
        
        cashFlowItems.push({
          id: `budget-${item.id}`,
          projectId: project.id,
          type: 'outflow',
          category: item.type === 'material' ? 'material' : 'labor',
          amount: item.estimatedCost,
          scheduledDate: scheduledDate.toISOString().split('T')[0],
          actualDate: item.actualCost > 0 ? scheduledDate.toISOString().split('T')[0] : undefined,
          description: `${item.itemName} - ${item.estimatedQuantity} وحدة`,
          status: item.actualCost > 0 ? 'completed' : 'scheduled',
          paymentMethod: 'bank',
          reference: `BUD-${item.id}`
        });
      });
    }

    // 3. Phase-based cash flows (التدفقات حسب المراحل)
    if (project.phases) {
      project.phases.forEach(phase => {
        // Phase startup costs (30% at start)
        cashFlowItems.push({
          id: `phase-start-${phase.id}`,
          projectId: project.id,
          phaseId: phase.id,
          type: 'outflow',
          category: 'overhead',
          amount: phase.estimatedCost * 0.3,
          scheduledDate: phase.estimatedStartDate,
          actualDate: phase.actualStartDate,
          description: `${phase.name} - تكاليف بداية المرحلة (30%)`,
          status: phase.actualStartDate ? 'completed' : 'scheduled',
          paymentMethod: 'bank',
          reference: `PHASE-${phase.id}-START`
        });

        // Phase completion costs (70% at end)
        cashFlowItems.push({
          id: `phase-end-${phase.id}`,
          projectId: project.id,
          phaseId: phase.id,
          type: 'outflow',
          category: 'labor',
          amount: phase.estimatedCost * 0.7,
          scheduledDate: phase.estimatedEndDate,
          actualDate: phase.actualEndDate,
          description: `${phase.name} - تكاليف إنجاز المرحلة (70%)`,
          status: phase.actualEndDate ? 'completed' : 
                  phase.status === 'completed' ? 'completed' : 'scheduled',
          paymentMethod: 'bank',
          reference: `PHASE-${phase.id}-END`
        });

        // Task-based cash flows (التدفقات حسب المهام)
        if (phase.tasks) {
          phase.tasks.forEach(task => {
            // Task material costs
            if (task.materials && task.materials.length > 0) {
              task.materials.forEach(material => {
                cashFlowItems.push({
                  id: `task-material-${task.id}-${material.id}`,
                  projectId: project.id,
                  phaseId: phase.id,
                  taskId: task.id,
                  type: 'outflow',
                  category: 'material',
                  amount: material.estimatedCost,
                  scheduledDate: material.deliveryDate || task.estimatedStartDate,
                  actualDate: material.status === 'used' ? material.deliveryDate : undefined,
                  description: `${material.materialName} - ${material.estimatedQuantity} وحدة للمهمة: ${task.name}`,
                  status: material.status === 'used' ? 'completed' : 
                          material.status === 'delivered' ? 'scheduled' : 'scheduled',
                  paymentMethod: 'bank',
                  reference: `MAT-${material.id}`
                });
              });
            }

            // Task labor costs
            cashFlowItems.push({
              id: `task-labor-${task.id}`,
              projectId: project.id,
              phaseId: phase.id,
              taskId: task.id,
              type: 'outflow',
              category: 'labor',
              amount: task.estimatedCost,
              scheduledDate: task.estimatedEndDate,
              actualDate: task.actualEndDate,
              description: `${task.name} - تكلفة العمالة (${task.estimatedHours} ساعة)`,
              status: task.status === 'completed' ? 'completed' : 
                      new Date(task.estimatedEndDate) < new Date() ? 'overdue' : 'scheduled',
              paymentMethod: 'bank',
              reference: `TASK-${task.id}`
            });
          });
        }
      });
    }

    // Add custom cash flows
    return [...cashFlowItems, ...customCashFlows].sort((a, b) => 
      new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime()
    );
  };

  const allCashFlows = generateComprehensiveCashFlow();

  // Generate monthly projections with detailed breakdown
  const generateMonthlyProjections = (): MonthlyCashFlow[] => {
    const monthlyData: { [key: string]: MonthlyCashFlow } = {};
    
    allCashFlows.forEach(item => {
      const date = new Date(item.scheduledDate);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = {
          month: date.toLocaleString('default', { month: 'long' }),
          year: date.getFullYear(),
          scheduledInflows: 0,
          scheduledOutflows: 0,
          actualInflows: 0,
          actualOutflows: 0,
          netFlow: 0,
          cumulativeFlow: 0
        };
      }

      if (item.type === 'inflow') {
        monthlyData[monthKey].scheduledInflows += item.amount;
        if (item.actualDate) {
          monthlyData[monthKey].actualInflows += item.amount;
        }
      } else {
        monthlyData[monthKey].scheduledOutflows += item.amount;
        if (item.actualDate) {
          monthlyData[monthKey].actualOutflows += item.amount;
        }
      }
    });

    // Calculate net flows and cumulative flows
    let cumulativeFlow = 0;
    const sortedMonths = Object.keys(monthlyData).sort();
    
    return sortedMonths.map(monthKey => {
      const month = monthlyData[monthKey];
      month.netFlow = (month.actualInflows || month.scheduledInflows) - (month.actualOutflows || month.scheduledOutflows);
      cumulativeFlow += month.netFlow;
      month.cumulativeFlow = cumulativeFlow;
      return month;
    });
  };

  const monthlyProjections = generateMonthlyProjections();

  // Filter cash flows based on selected criteria
  const filteredCashFlow = allCashFlows.filter(item => {
    const itemDate = new Date(item.scheduledDate);
    const categoryMatch = selectedCategory === 'All' || item.category === selectedCategory;
    const yearMatch = itemDate.getFullYear().toString() === selectedYear;
    return categoryMatch && yearMatch;
  });

  // Generate notifications for upcoming payments and overdue items
  useEffect(() => {
    const generateNotifications = () => {
      const today = new Date();
      const upcomingThreshold = new Date();
      upcomingThreshold.setDate(today.getDate() + 7); // 7 days ahead

      const newNotifications: any[] = [];

      allCashFlows.forEach(item => {
        const itemDate = new Date(item.scheduledDate);
        
        // Overdue items
        if (itemDate < today && item.status === 'scheduled') {
          newNotifications.push({
            id: `overdue-${item.id}`,
            type: 'overdue',
            title: 'عنصر متأخر',
            message: `${item.description} - متأخر منذ ${Math.ceil((today.getTime() - itemDate.getTime()) / (1000 * 60 * 60 * 24))} يوم`,
            amount: item.amount,
            date: item.scheduledDate,
            priority: 'high'
          });
        }
        
        // Upcoming items (within 7 days)
        if (itemDate >= today && itemDate <= upcomingThreshold && item.status === 'scheduled') {
          newNotifications.push({
            id: `upcoming-${item.id}`,
            type: 'upcoming',
            title: item.type === 'inflow' ? 'إيراد قادم' : 'مصروف قادم',
            message: `${item.description} - مستحق خلال ${Math.ceil((itemDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))} يوم`,
            amount: item.amount,
            date: item.scheduledDate,
            priority: 'medium'
          });
        }
      });

      setNotifications(newNotifications);
    };

    generateNotifications();
  }, [allCashFlows]);

  // Calculate summary statistics
  const totalInflows = filteredCashFlow.filter(item => item.type === 'inflow').reduce((sum, item) => sum + item.amount, 0);
  const totalOutflows = filteredCashFlow.filter(item => item.type === 'outflow').reduce((sum, item) => sum + item.amount, 0);
  const netCashFlow = totalInflows - totalOutflows;
  const completedInflows = filteredCashFlow.filter(item => item.type === 'inflow' && item.status === 'completed').reduce((sum, item) => sum + item.amount, 0);
  const completedOutflows = filteredCashFlow.filter(item => item.type === 'outflow' && item.status === 'completed').reduce((sum, item) => sum + item.amount, 0);

  // Category breakdown for pie chart
  const categoryBreakdown = filteredCashFlow.reduce((acc, item) => {
    const category = item.category;
    if (!acc[category]) {
      acc[category] = { name: category, value: 0, color: getCategoryColor(category) };
    }
    acc[category].value += item.amount;
    return acc;
  }, {} as Record<string, { name: string; value: number; color: string }>);

  const categoryData = Object.values(categoryBreakdown);

  function getCategoryColor(category: string): string {
    const colors: Record<string, string> = {
      payment: '#10B981',
      material: '#3B82F6',
      labor: '#8B5CF6',
      equipment: '#F59E0B',
      overhead: '#6B7280'
    };
    return colors[category] || '#9CA3AF';
  }

  const handleCreateCashFlow = (cashFlowData: Omit<CashFlowItem, 'id'>) => {
    const newCashFlow: CashFlowItem = {
      ...cashFlowData,
      id: `custom-${Date.now()}`
    };
    
    setCustomCashFlows([...customCashFlows, newCashFlow]);
    setIsModalOpen(false);
  };

  const handleUpdateCashFlow = (cashFlowData: Omit<CashFlowItem, 'id'>) => {
    if (editingCashFlow) {
      setCustomCashFlows(customCashFlows.map(cf => 
        cf.id === editingCashFlow.id ? { ...cashFlowData, id: editingCashFlow.id } : cf
      ));
      setEditingCashFlow(null);
      setIsModalOpen(false);
    }
  };

  const handleDeleteCashFlow = (cashFlowId: string) => {
    if (confirm('هل أنت متأكد من حذف هذا التدفق النقدي؟')) {
      setCustomCashFlows(customCashFlows.filter(cf => cf.id !== cashFlowId));
    }
  };

  const openEditModal = (cashFlow: CashFlowItem) => {
    setEditingCashFlow(cashFlow);
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingCashFlow(null);
    setIsModalOpen(true);
  };

  const exportCashFlowReport = () => {
    const printContent = document.getElementById('cash-flow-content');
    if (printContent) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>تقرير التدفقات النقدية - ${project.name}</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 20px; direction: rtl; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: right; }
                th { background-color: #f2f2f2; font-weight: bold; }
                .header { text-align: center; margin-bottom: 20px; }
                .summary { margin: 20px 0; padding: 15px; background: #f9f9f9; }
                .positive { color: #059669; font-weight: bold; }
                .negative { color: #DC2626; font-weight: bold; }
                .chart-placeholder { height: 200px; background: #f5f5f5; display: flex; align-items: center; justify-content: center; margin: 20px 0; }
              </style>
            </head>
            <body>
              <div class="header">
                <h1>تقرير التدفقات النقدية التفصيلي</h1>
                <h2>${project.name}</h2>
                <p>تاريخ الإنشاء: ${new Date().toLocaleDateString('ar-SA')}</p>
                <p>الفترة: ${selectedPeriod === 'monthly' ? 'شهرية' : selectedPeriod === 'quarterly' ? 'ربع سنوية' : 'سنوية'} - ${selectedYear}</p>
              </div>
              
              <div class="summary">
                <h3>ملخص التدفقات النقدية</h3>
                <p>إجمالي الإيرادات: <span class="positive">${totalInflows.toLocaleString()} ريال</span></p>
                <p>إجمالي المصروفات: <span class="negative">${totalOutflows.toLocaleString()} ريال</span></p>
                <p>صافي التدفق النقدي: <span class="${netCashFlow >= 0 ? 'positive' : 'negative'}">${netCashFlow.toLocaleString()} ريال</span></p>
                <p>عدد المعاملات: ${filteredCashFlow.length}</p>
              </div>
              
              <div class="chart-placeholder">
                <p>الرسوم البيانية متاحة في النسخة الرقمية</p>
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

  const getStatusColor = (status: CashFlowItem['status']) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'overdue': return 'bg-red-100 text-red-800';
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category: CashFlowItem['category']) => {
    switch (category) {
      case 'payment': return <DollarSign className="h-4 w-4 text-green-500" />;
      case 'material': return <TrendingDown className="h-4 w-4 text-blue-500" />;
      case 'labor': return <TrendingDown className="h-4 w-4 text-purple-500" />;
      case 'equipment': return <TrendingDown className="h-4 w-4 text-orange-500" />;
      case 'overhead': return <TrendingDown className="h-4 w-4 text-gray-500" />;
      default: return <DollarSign className="h-4 w-4 text-gray-500" />;
    }
  };

  const periodOptions = [
    { value: 'monthly', label: 'شهرية' },
    { value: 'quarterly', label: 'ربع سنوية' },
    { value: 'yearly', label: 'سنوية' }
  ];

  const categoryOptions = [
    { value: 'All', label: 'جميع الفئات' },
    { value: 'payment', label: 'المدفوعات' },
    { value: 'material', label: 'المواد' },
    { value: 'labor', label: 'العمالة' },
    { value: 'equipment', label: 'المعدات' },
    { value: 'overhead', label: 'المصاريف العامة' }
  ];

  const yearOptions = [
    { value: '2023', label: '2023' },
    { value: '2024', label: '2024' },
    { value: '2025', label: '2025' }
  ];

  return (
    <div id="cash-flow-content" className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">التدفقات النقدية - {project.name}</h2>
          <p className="text-gray-500">تتبع التدفقات النقدية بناءً على المهام ومراحل العمل ومدد الإنجاز</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={exportCashFlowReport}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
          >
            <Download className="h-4 w-4" />
            <span>تصدير التقرير</span>
          </button>
          <button
            onClick={openCreateModal}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>إضافة تدفق نقدي</span>
          </button>
        </div>
      </div>

      {/* Notifications Panel */}
      {notifications.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-3">
            <Bell className="h-5 w-5 text-yellow-600" />
            <h3 className="font-medium text-yellow-800">التنبيهات ({notifications.length})</h3>
          </div>
          <div className="space-y-2">
            {notifications.slice(0, 3).map(notification => (
              <div key={notification.id} className={`p-3 rounded-lg ${
                notification.priority === 'high' ? 'bg-red-50 border border-red-200' : 'bg-blue-50 border border-blue-200'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {notification.priority === 'high' ? (
                      <AlertTriangle className="h-4 w-4 text-red-500" />
                    ) : (
                      <Clock className="h-4 w-4 text-blue-500" />
                    )}
                    <span className="font-medium">{notification.title}</span>
                  </div>
                  <span className="font-bold text-gray-900">${notification.amount.toLocaleString()}</span>
                </div>
                <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Control Panel */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">الفترة الزمنية</label>
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {periodOptions.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">السنة</label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {yearOptions.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">الفئة</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {categoryOptions.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
          
          <div className="flex items-end">
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSelectedPeriod('monthly');
                setSelectedYear('2024');
              }}
              className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-lg font-medium transition-colors"
            >
              إعادة تعيين المرشحات
            </button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">إجمالي الإيرادات</p>
              <p className="text-2xl font-bold text-green-600">${totalInflows.toLocaleString()}</p>
              <p className="text-sm text-green-600 mt-1">مكتمل: ${completedInflows.toLocaleString()}</p>
            </div>
            <TrendingUp className="h-8 w-8 text-green-500" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">إجمالي المصروفات</p>
              <p className="text-2xl font-bold text-red-600">${totalOutflows.toLocaleString()}</p>
              <p className="text-sm text-red-600 mt-1">مكتمل: ${completedOutflows.toLocaleString()}</p>
            </div>
            <TrendingDown className="h-8 w-8 text-red-500" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">صافي التدفق النقدي</p>
              <p className={`text-2xl font-bold ${netCashFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${netCashFlow.toLocaleString()}
              </p>
              <p className="text-sm text-gray-600 mt-1">
                {netCashFlow >= 0 ? 'ربح متوقع' : 'خسارة متوقعة'}
              </p>
            </div>
            <DollarSign className="h-8 w-8 text-blue-500" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">عدد المعاملات</p>
              <p className="text-2xl font-bold text-blue-600">{filteredCashFlow.length}</p>
              <p className="text-sm text-blue-600 mt-1">
                مكتمل: {filteredCashFlow.filter(cf => cf.status === 'completed').length}
              </p>
            </div>
            <Calendar className="h-8 w-8 text-blue-500" />
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Cash Flow Trend */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">اتجاه التدفق النقدي الشهري</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyProjections}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip 
                formatter={(value) => [`$${Number(value).toLocaleString()}`, '']}
                labelFormatter={(label) => `الشهر: ${label}`}
              />
              <Line type="monotone" dataKey="scheduledInflows" stroke="#10B981" strokeWidth={2} name="الإيرادات المجدولة" />
              <Line type="monotone" dataKey="scheduledOutflows" stroke="#EF4444" strokeWidth={2} name="المصروفات المجدولة" />
              <Line type="monotone" dataKey="cumulativeFlow" stroke="#3B82F6" strokeWidth={3} name="التدفق التراكمي" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Category Breakdown */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">توزيع التدفقات حسب الفئة</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                label={({ name, value }) => `${name}: $${value.toLocaleString()}`}
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => [`$${Number(value).toLocaleString()}`, 'المبلغ']} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Monthly Breakdown Chart */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">التوزيع الشهري للتدفقات</h3>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={monthlyProjections}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip 
              formatter={(value) => [`$${Number(value).toLocaleString()}`, '']}
              labelFormatter={(label) => `الشهر: ${label}`}
            />
            <Bar dataKey="scheduledInflows" fill="#10B981" name="الإيرادات المجدولة" />
            <Bar dataKey="scheduledOutflows" fill="#EF4444" name="المصروفات المجدولة" />
            <Bar dataKey="netFlow" fill="#3B82F6" name="صافي التدفق" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Detailed Cash Flow Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">تفاصيل التدفقات النقدية ({filteredCashFlow.length} معاملة)</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">التاريخ</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">النوع</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">الفئة</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">الوصف</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">المبلغ</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">الحالة</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">المرجع</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredCashFlow.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                      <div>
                        <div>{new Date(item.scheduledDate).toLocaleDateString('ar-SA')}</div>
                        {item.actualDate && (
                          <div className="text-xs text-gray-500">
                            فعلي: {new Date(item.actualDate).toLocaleDateString('ar-SA')}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      {item.type === 'inflow' ? (
                        <TrendingUp className="h-4 w-4 text-green-500" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-red-500" />
                      )}
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        item.type === 'inflow' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {item.type === 'inflow' ? 'إيراد' : 'مصروف'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      {getCategoryIcon(item.category)}
                      <span className="text-sm text-gray-900">
                        {item.category === 'payment' ? 'دفعة' :
                         item.category === 'material' ? 'مواد' :
                         item.category === 'labor' ? 'عمالة' :
                         item.category === 'equipment' ? 'معدات' : 'مصاريف عامة'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    <div className="max-w-xs">
                      <div className="font-medium">{item.description}</div>
                      {item.taskId && (
                        <div className="text-xs text-blue-600">مرتبط بمهمة</div>
                      )}
                      {item.phaseId && (
                        <div className="text-xs text-purple-600">مرتبط بمرحلة</div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <span className={item.type === 'inflow' ? 'text-green-600' : 'text-red-600'}>
                      {item.type === 'inflow' ? '+' : '-'}${item.amount.toLocaleString()}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                      {item.status === 'completed' ? 'مكتمل' :
                       item.status === 'overdue' ? 'متأخر' : 'مجدول'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.reference || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      {customCashFlows.some(cf => cf.id === item.id) && (
                        <>
                          <button 
                            onClick={() => openEditModal(item)}
                            className="text-blue-600 hover:text-blue-900"
                            title="تعديل"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={() => handleDeleteCashFlow(item.id)}
                            className="text-red-600 hover:text-red-900"
                            title="حذف"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Monthly Projections Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">التوقعات الشهرية للتدفقات النقدية</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">الشهر</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الإيرادات المجدولة</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">المصروفات المجدولة</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الإيرادات الفعلية</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">المصروفات الفعلية</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">صافي التدفق</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">التدفق التراكمي</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {monthlyProjections.map((month, index) => (
                <tr key={`${month.year}-${month.month}`} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {month.month} {month.year}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-green-600">
                    ${month.scheduledInflows.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-red-600">
                    ${month.scheduledOutflows.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-green-700">
                    ${month.actualInflows.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-red-700">
                    ${month.actualOutflows.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium">
                    <span className={month.netFlow >= 0 ? 'text-green-600' : 'text-red-600'}>
                      ${month.netFlow.toLocaleString()}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-bold">
                    <span className={month.cumulativeFlow >= 0 ? 'text-green-600' : 'text-red-600'}>
                      ${month.cumulativeFlow.toLocaleString()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cash Flow Form Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingCashFlow(null);
        }}
        title={editingCashFlow ? 'تعديل التدفق النقدي' : 'إضافة تدفق نقدي جديد'}
        size="lg"
      >
        <CashFlowForm
          projectId={project.id}
          cashFlow={editingCashFlow || undefined}
          onSubmit={editingCashFlow ? handleUpdateCashFlow : handleCreateCashFlow}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingCashFlow(null);
          }}
        />
      </Modal>
    </div>
  );
};

export default ProjectCashFlow;