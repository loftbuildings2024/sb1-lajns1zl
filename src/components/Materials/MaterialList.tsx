import React, { useState } from 'react';
import { Package, TreePine, Wrench, FileText } from 'lucide-react';
import { mockMaterials } from '../../data/mockData';
import { Material } from '../../types';
import MaterialTree from './MaterialTree';
import ServiceTree from './ServiceTree';
import PurchaseInvoice from './PurchaseInvoice';

const MaterialList: React.FC = () => {
  const [materials, setMaterials] = useState<Material[]>(mockMaterials);
  const [activeTab, setActiveTab] = useState('materials');

  const tabs = [
    { id: 'materials', name: 'Material Tree', icon: TreePine },
    { id: 'services', name: 'Services Tree', icon: Wrench },
    { id: 'invoices', name: 'Purchase Invoices', icon: FileText }
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'materials':
        return <MaterialTree materials={materials} onUpdateMaterials={setMaterials} onNavigate={() => {}} />;
      case 'services':
        return <ServiceTree onNavigate={() => {}} />;
      case 'invoices':
        return <PurchaseInvoice onNavigate={() => {}} />;
      default:
        return <MaterialTree materials={materials} onUpdateMaterials={setMaterials} onNavigate={() => {}} />;
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Materials Management</h2>
          <p className="text-gray-500">Manage materials, services, and purchase invoices</p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      {renderContent()}
    </div>
  );
};

export default MaterialList;