import React, { useState } from 'react';
import { DollarSign, Search, Plus, CreditCard as Edit, Trash2, Calendar, TrendingUp, TrendingDown, Building, BookOpen, FileText, Calculator } from 'lucide-react';
import { mockFinancialRecords, mockProjects } from '../../data/mockData';
import { FinancialRecord } from '../../types';
import Modal from '../Common/Modal';
import FinancialForm from './FinancialForm';
import EnhancedAccountTree from './EnhancedAccountTree';
import SimpleJournalEntry from './SimpleJournalEntry';
import FinancialStatements from './FinancialStatements';
import CostCenterList from './CostCenterList';

const FinancialList: React.FC = () => {
  const [activeTab, setActiveTab] = useState('records');
  const [financials, setFinancials] = useState<FinancialRecord[]>(mockFinancialRecords);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedProject, setSelectedProject] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFinancial, setEditingFinancial] = useState<FinancialRecord | null>(null);

  const types = ['All', 'income', 'expense'];
  const projects = ['All', ...mockProjects.map(p => ({ id: p.id, name: p.name }))];

  const filteredFinancials = financials.filter(financial => {
    const matchesSearch = financial.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         financial.recipientPayee.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'All' || financial.type === selectedType;
    const matchesProject = selectedProject === 'All' || financial.projectId === selectedProject;
    return matchesSearch && matchesType && matchesProject;
  });

  const getProjectName = (projectId: string) => {
    const project = mockProjects.find(p => p.id === projectId);
    return project ? project.name : 'Unknown Project';
  };

  const totalIncome = financials.filter(f => f.type === 'income').reduce((sum, f) => sum + f.amount, 0);
  const totalExpenses = financials.filter(f => f.type === 'expense').reduce((sum, f) => sum + f.amount, 0);
  const netProfit = totalIncome - totalExpenses;

  const handleCreateFinancial = (financialData: Omit<FinancialRecord, 'id'>) => {
    const newFinancial: FinancialRecord = {
      ...financialData,
      id: (financials.length + 1).toString()
    };
    setFinancials([...financials, newFinancial]);
    setIsModalOpen(false);
  };

  const handleUpdateFinancial = (financialData: Omit<FinancialRecord, 'id'>) => {
    if (editingFinancial) {
      const updatedFinancials = financials.map(f => 
        f.id === editingFinancial.id ? { ...financialData, id: editingFinancial.id } : f
      );
      setFinancials(updatedFinancials);
      setEditingFinancial(null);
      setIsModalOpen(false);
    }
  };

  const handleDeleteFinancial = (financialId: string) => {
    if (confirm('Are you sure you want to delete this financial record?')) {
      setFinancials(financials.filter(f => f.id !== financialId));
    }
  };

  const openEditModal = (financial: FinancialRecord) => {
    setEditingFinancial(financial);
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingFinancial(null);
    setIsModalOpen(true);
  };

  const handleFinancialClick = (financial: FinancialRecord) => {
    console.log('Financial record clicked:', financial.description);
  };

  const tabs = [
    { id: 'records', name: 'Financial Records', icon: DollarSign },
    { id: 'accounts', name: 'Chart of Accounts', icon: Building },
    { id: 'costcenters', name: 'مراكز التكلفة', icon: Calculator },
    { id: 'journal', name: 'قيود اليومية', icon: BookOpen },
    { id: 'statements', name: 'Financial Statements', icon: FileText }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'accounts':
        return <EnhancedAccountTree />;
      case 'costcenters':
        return <CostCenterList />;
      case 'journal':
        return <SimpleJournalEntry />;
      case 'statements':
        return <FinancialStatements />;
      default:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Income</p>
                    <p className="text-2xl font-bold text-green-600">${totalIncome.toLocaleString()}</p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-green-500" />
                </div>
              </div>
              
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Expenses</p>
                    <p className="text-2xl font-bold text-red-600">${totalExpenses.toLocaleString()}</p>
                  </div>
                  <TrendingDown className="h-8 w-8 text-red-500" />
                </div>
              </div>
              
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Net Profit</p>
                    <p className={`text-2xl font-bold ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      ${netProfit.toLocaleString()}
                    </p>
                  </div>
                  <DollarSign className="h-8 w-8 text-blue-500" />
                </div>
              </div>
              
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Records</p>
                    <p className="text-2xl font-bold text-blue-600">{financials.length}</p>
                  </div>
                  <DollarSign className="h-8 w-8 text-blue-500" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="relative">
                  <Search className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search records..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {types.map(type => (
                    <option key={type} value={type}>
                      {type === 'All' ? 'All Types' : type.charAt(0).toUpperCase() + type.slice(1)}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedProject}
                  onChange={(e) => setSelectedProject(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="All">All Projects</option>
                  {projects.slice(1).map(project => (
                    <option key={project.id} value={project.id}>{project.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Category
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Description
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Project
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Recipient/Payer
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredFinancials.map((financial) => (
                      <tr 
                        key={financial.id} 
                        className="hover:bg-gray-50 cursor-pointer"
                        onClick={() => handleFinancialClick(financial)}
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 text-gray-400 mr-1" />
                            {new Date(financial.date).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            financial.type === 'income' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {financial.type === 'income' ? (
                              <TrendingUp className="h-3 w-3 mr-1" />
                            ) : (
                              <TrendingDown className="h-3 w-3 mr-1" />
                            )}
                            {financial.type}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {financial.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          <div className="max-w-xs truncate">{financial.description}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {getProjectName(financial.projectId)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {financial.recipientPayee}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <span className={financial.type === 'income' ? 'text-green-600' : 'text-red-600'}>
                            {financial.type === 'income' ? '+' : '-'}${financial.amount.toLocaleString()}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                openEditModal(financial);
                              }}
                              className="text-blue-600 hover:text-blue-900"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteFinancial(financial.id);
                              }}
                              className="text-red-600 hover:text-red-900"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Financial Management</h2>
          <p className="text-gray-500">Track income, expenses, manage accounts, and generate financial statements</p>
        </div>
        {activeTab === 'records' && (
          <button 
            onClick={openCreateModal}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Add Record</span>
          </button>
        )}
      </div>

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

      {renderTabContent()}

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingFinancial(null);
        }}
        title={editingFinancial ? 'Edit Financial Record' : 'Add New Financial Record'}
        size="lg"
      >
        <FinancialForm
          financial={editingFinancial || undefined}
          onSubmit={editingFinancial ? handleUpdateFinancial : handleCreateFinancial}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingFinancial(null);
          }}
        />
      </Modal>
    </div>
  );
};

export default FinancialList;