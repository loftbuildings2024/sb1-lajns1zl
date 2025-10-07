import React, { useState } from 'react';
import { Calculator, Search, Plus, CreditCard as Edit, Trash2, Eye, FileText, Users, FolderOpen, DollarSign, TrendingUp, TrendingDown, Building2 } from 'lucide-react';
import { CostCenter } from '../../types';
import { mockCostCenters } from '../../data/mockData';
import Modal from '../Common/Modal';
import CostCenterForm from './CostCenterForm';
import CostCenterStatement from './CostCenterStatement';

const CostCenterList: React.FC = () => {
  const [costCenters, setCostCenters] = useState<CostCenter[]>(mockCostCenters);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClient, setSelectedClient] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isStatementModalOpen, setIsStatementModalOpen] = useState(false);
  const [editingCostCenter, setEditingCostCenter] = useState<CostCenter | null>(null);
  const [viewingCostCenter, setViewingCostCenter] = useState<CostCenter | null>(null);

  const clients = ['All', ...new Set(costCenters.map(cc => cc.clientName).filter(Boolean))];
  const statuses = ['All', 'نشط', 'غير نشط'];

  const filteredCostCenters = costCenters.filter(costCenter => {
    const matchesSearch = costCenter.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         costCenter.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (costCenter.description || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClient = selectedClient === 'All' || costCenter.clientName === selectedClient;
    const matchesStatus = selectedStatus === 'All' || 
                         (selectedStatus === 'نشط' && costCenter.isActive) ||
                         (selectedStatus === 'غير نشط' && !costCenter.isActive);
    return matchesSearch && matchesClient && matchesStatus;
  });

  const handleCreateCostCenter = (costCenterData: Omit<CostCenter, 'id' | 'createdDate' | 'totalCosts' | 'totalRevenues' | 'netResult' | 'transactions'>) => {
    const newCostCenter: CostCenter = {
      ...costCenterData,
      id: (costCenters.length + 1).toString(),
      createdDate: new Date().toISOString().split('T')[0],
      totalCosts: 0,
      totalRevenues: 0,
      netResult: 0,
      transactions: []
    };
    setCostCenters([...costCenters, newCostCenter]);
    setIsModalOpen(false);
  };

  const handleUpdateCostCenter = (costCenterData: Omit<CostCenter, 'id' | 'createdDate' | 'totalCosts' | 'totalRevenues' | 'netResult' | 'transactions'>) => {
    if (editingCostCenter) {
      const updatedCostCenters = costCenters.map(cc => 
        cc.id === editingCostCenter.id 
          ? { 
              ...costCenterData, 
              id: editingCostCenter.id,
              createdDate: editingCostCenter.createdDate,
              totalCosts: editingCostCenter.totalCosts,
              totalRevenues: editingCostCenter.totalRevenues,
              netResult: editingCostCenter.netResult,
              transactions: editingCostCenter.transactions
            } 
          : cc
      );
      setCostCenters(updatedCostCenters);
      setEditingCostCenter(null);
      setIsModalOpen(false);
    }
  };

  const handleDeleteCostCenter = (costCenterId: string) => {
    const costCenter = costCenters.find(cc => cc.id === costCenterId);
    if (costCenter && costCenter.transactions.length > 0) {
      alert('لا يمكن حذف مركز التكلفة لأنه يحتوي على معاملات. يجب نقل المعاملات أولاً أو إلغاء تفعيل المركز.');
      return;
    }
    
    if (confirm('هل أنت متأكد من حذف مركز التكلفة هذا؟')) {
      setCostCenters(costCenters.filter(cc => cc.id !== costCenterId));
    }
  };

  const toggleCostCenterStatus = (costCenterId: string) => {
    setCostCenters(costCenters.map(cc => 
      cc.id === costCenterId ? { ...cc, isActive: !cc.isActive } : cc
    ));
  };

  const openEditModal = (costCenter: CostCenter) => {
    setEditingCostCenter(costCenter);
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingCostCenter(null);
    setIsModalOpen(true);
  };

  const openStatementModal = (costCenter: CostCenter) => {
    setViewingCostCenter(costCenter);
    setIsStatementModalOpen(true);
  };

  const handleCostCenterClick = (costCenter: CostCenter) => {
    openStatementModal(costCenter);
  };

  // Calculate summary statistics
  const totalCostCenters = costCenters.length;
  const activeCostCenters = costCenters.filter(cc => cc.isActive).length;
  const totalCosts = costCenters.reduce((sum, cc) => sum + cc.totalCosts, 0);
  const totalRevenues = costCenters.reduce((sum, cc) => sum + cc.totalRevenues, 0);
  const netResult = totalRevenues - totalCosts;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">إدارة مراكز التكلفة</h3>
          <p className="text-gray-500">إنشاء وإدارة مراكز التكلفة مع ربطها بالعملاء والمشاريع</p>
        </div>
        <button 
          onClick={openCreateModal}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>مركز تكلفة جديد</span>
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">إجمالي المراكز</p>
              <p className="text-2xl font-bold text-blue-700">{totalCostCenters}</p>
            </div>
            <Calculator className="h-8 w-8 text-blue-500" />
          </div>
        </div>
        
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">المراكز النشطة</p>
              <p className="text-2xl font-bold text-green-700">{activeCostCenters}</p>
            </div>
            <Building2 className="h-8 w-8 text-green-500" />
          </div>
        </div>
        
        <div className="bg-red-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-red-600">إجمالي التكاليف</p>
              <p className="text-2xl font-bold text-red-700">${totalCosts.toLocaleString()}</p>
            </div>
            <TrendingDown className="h-8 w-8 text-red-500" />
          </div>
        </div>
        
        <div className="bg-purple-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600">إجمالي الإيرادات</p>
              <p className="text-2xl font-bold text-purple-700">${totalRevenues.toLocaleString()}</p>
            </div>
            <TrendingUp className="h-8 w-8 text-purple-500" />
          </div>
        </div>
        
        <div className="bg-orange-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-orange-600">صافي النتيجة</p>
              <p className={`text-2xl font-bold ${netResult >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                ${Math.abs(netResult).toLocaleString()}
              </p>
            </div>
            <DollarSign className="h-8 w-8 text-orange-500" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="البحث في مراكز التكلفة..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <select
            value={selectedClient}
            onChange={(e) => setSelectedClient(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {clients.map(client => (
              <option key={client} value={client}>
                {client === 'All' ? 'جميع العملاء' : client}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {statuses.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Cost Centers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCostCenters.map((costCenter) => (
          <div 
            key={costCenter.id} 
            className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => handleCostCenterClick(costCenter)}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="bg-blue-100 p-2 rounded-lg">
                  <Calculator className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">{costCenter.name}</h4>
                  <p className="text-sm text-gray-500 font-mono">{costCenter.code}</p>
                </div>
              </div>
              <div className="flex items-center space-x-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleCostCenterStatus(costCenter.id);
                  }}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    costCenter.isActive ? 'bg-green-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      costCenter.isActive ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>

            {costCenter.description && (
              <p className="text-sm text-gray-600 mb-4">{costCenter.description}</p>
            )}

            <div className="space-y-2 text-sm mb-4">
              {costCenter.clientName && (
                <div className="flex items-center text-blue-600">
                  <Users className="h-4 w-4 mr-1" />
                  <span>العميل: {costCenter.clientName}</span>
                </div>
              )}
              {costCenter.projectName && (
                <div className="flex items-center text-green-600">
                  <FolderOpen className="h-4 w-4 mr-1" />
                  <span>المشروع: {costCenter.projectName}</span>
                </div>
              )}
              <div className="flex items-center text-gray-600">
                <FileText className="h-4 w-4 mr-1" />
                <span>المعاملات: {costCenter.transactions.length}</span>
              </div>
            </div>

            {/* Financial Summary */}
            <div className="bg-gray-50 p-3 rounded-lg mb-4">
              <div className="grid grid-cols-1 gap-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">التكاليف:</span>
                  <span className="font-medium text-red-600">${costCenter.totalCosts.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">الإيرادات:</span>
                  <span className="font-medium text-green-600">${costCenter.totalRevenues.toLocaleString()}</span>
                </div>
                <div className="flex justify-between border-t border-gray-200 pt-2">
                  <span className="font-medium text-gray-900">صافي النتيجة:</span>
                  <span className={`font-bold ${costCenter.netResult >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ${Math.abs(costCenter.netResult).toLocaleString()}
                    <span className="text-xs ml-1">
                      {costCenter.netResult >= 0 ? '(ربح)' : '(خسارة)'}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  openStatementModal(costCenter);
                }}
                className="flex-1 bg-purple-50 text-purple-600 px-3 py-2 rounded-lg hover:bg-purple-100 flex items-center justify-center space-x-1 text-sm"
              >
                <Eye className="h-4 w-4" />
                <span>كشف الحساب</span>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  openEditModal(costCenter);
                }}
                className="flex-1 bg-blue-50 text-blue-600 px-3 py-2 rounded-lg hover:bg-blue-100 flex items-center justify-center space-x-1 text-sm"
              >
                <Edit className="h-4 w-4" />
                <span>تعديل</span>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteCostCenter(costCenter.id);
                }}
                className="bg-red-50 text-red-600 px-3 py-2 rounded-lg hover:bg-red-100 flex items-center justify-center"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 text-xs text-gray-500 text-center">
              أنشئ في {new Date(costCenter.createdDate).toLocaleDateString('ar-SA')}
            </div>
          </div>
        ))}
      </div>

      {filteredCostCenters.length === 0 && (
        <div className="text-center py-12">
          <Calculator className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">لا توجد مراكز تكلفة</h3>
          <p className="text-gray-600 mb-4">ابدأ بإنشاء مركز تكلفة جديد لتنظيم التكاليف والإيرادات</p>
          <button
            onClick={openCreateModal}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2 mx-auto"
          >
            <Plus className="w-4 h-4" />
            <span>إنشاء مركز تكلفة جديد</span>
          </button>
        </div>
      )}

      {/* Cost Center Form Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingCostCenter(null);
        }}
        title={editingCostCenter ? 'تعديل مركز التكلفة' : 'إنشاء مركز تكلفة جديد'}
        size="lg"
      >
        <CostCenterForm
          costCenter={editingCostCenter || undefined}
          onSubmit={editingCostCenter ? handleUpdateCostCenter : handleCreateCostCenter}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingCostCenter(null);
          }}
        />
      </Modal>

      {/* Cost Center Statement Modal */}
      {viewingCostCenter && (
        <CostCenterStatement
          isOpen={isStatementModalOpen}
          onClose={() => {
            setIsStatementModalOpen(false);
            setViewingCostCenter(null);
          }}
          costCenter={viewingCostCenter}
        />
      )}
    </div>
  );
};

export default CostCenterList;