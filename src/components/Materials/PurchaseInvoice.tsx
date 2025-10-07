import React, { useState } from 'react';
import { FileText, Plus, Search, Edit, Trash2, Calendar, DollarSign, Building } from 'lucide-react';
import Modal from '../Common/Modal';
import PurchaseInvoiceForm from './PurchaseInvoiceForm';
import { mockMaterials, mockProjects } from '../../data/mockData';

interface PurchaseInvoiceItem {
  materialId: string;
  materialName: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
  lastPurchasePrice?: number;
}

interface PurchaseInvoice {
  id: string;
  invoiceNumber: string;
  supplier: string;
  location: string;
  contractId: string;
  contractClassification: string;
  date: string;
  items: PurchaseInvoiceItem[];
  totalAmount: number;
  status: 'draft' | 'approved' | 'paid';
}

interface PurchaseInvoiceProps {
  onNavigate?: (tab: string) => void;
}

const PurchaseInvoice: React.FC<PurchaseInvoiceProps> = ({ onNavigate }) => {
  const [invoices, setInvoices] = useState<PurchaseInvoice[]>([
    {
      id: '1',
      invoiceNumber: 'INV-2024-001',
      supplier: 'MetalWorks Inc',
      location: 'Downtown Office Complex',
      contractId: '1',
      contractClassification: 'Materials Supply',
      date: '2024-02-15',
      items: [
        {
          materialId: '1',
          materialName: 'Steel Beams I-Type',
          quantity: 50,
          unitCost: 450,
          totalCost: 22500,
          lastPurchasePrice: 445
        }
      ],
      totalAmount: 22500,
      status: 'approved'
    },
    {
      id: '2',
      invoiceNumber: 'INV-2024-002',
      supplier: 'ConcretePlus Ltd',
      location: 'Residential Plaza',
      contractId: '2',
      contractClassification: 'Foundation Materials',
      date: '2024-02-20',
      items: [
        {
          materialId: '2',
          materialName: 'Concrete Mix C30',
          quantity: 100,
          unitCost: 120,
          totalCost: 12000,
          lastPurchasePrice: 118
        }
      ],
      totalAmount: 12000,
      status: 'paid'
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<PurchaseInvoice | null>(null);

  const statuses = ['All', 'draft', 'approved', 'paid'];

  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         invoice.supplier.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'All' || invoice.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const getProjectName = (contractId: string) => {
    const project = mockProjects.find(p => p.id === contractId);
    return project ? project.name : 'Unknown Project';
  };

  const handleCreateInvoice = (invoiceData: Omit<PurchaseInvoice, 'id'>) => {
    const newInvoice: PurchaseInvoice = {
      ...invoiceData,
      id: (invoices.length + 1).toString()
    };
    setInvoices([...invoices, newInvoice]);
    setIsModalOpen(false);
  };

  const handleUpdateInvoice = (invoiceData: Omit<PurchaseInvoice, 'id'>) => {
    if (editingInvoice) {
      const updatedInvoices = invoices.map(inv => 
        inv.id === editingInvoice.id ? { ...invoiceData, id: editingInvoice.id } : inv
      );
      setInvoices(updatedInvoices);
      setEditingInvoice(null);
      setIsModalOpen(false);
    }
  };

  const handleDeleteInvoice = (invoiceId: string) => {
    if (confirm('Are you sure you want to delete this invoice?')) {
      setInvoices(invoices.filter(inv => inv.id !== invoiceId));
    }
  };

  const openEditModal = (invoice: PurchaseInvoice) => {
    setEditingInvoice(invoice);
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingInvoice(null);
    setIsModalOpen(true);
  };

  const getStatusColor = (status: PurchaseInvoice['status']) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'approved': return 'bg-blue-100 text-blue-800';
      case 'paid': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const totalInvoiceValue = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
  const paidInvoices = invoices.filter(inv => inv.status === 'paid').length;
  const pendingInvoices = invoices.filter(inv => inv.status === 'approved').length;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Purchase Invoices</h3>
          <p className="text-gray-500">Manage material purchase invoices and supplier payments</p>
        </div>
        <button 
          onClick={openCreateModal}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>New Invoice</span>
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">Total Invoices</p>
              <p className="text-2xl font-bold text-blue-700">{invoices.length}</p>
            </div>
            <FileText className="h-8 w-8 text-blue-500" />
          </div>
        </div>
        
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">Total Value</p>
              <p className="text-2xl font-bold text-green-700">${totalInvoiceValue.toLocaleString()}</p>
            </div>
            <DollarSign className="h-8 w-8 text-green-500" />
          </div>
        </div>
        
        <div className="bg-yellow-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-yellow-600">Pending</p>
              <p className="text-2xl font-bold text-yellow-700">{pendingInvoices}</p>
            </div>
            <Calendar className="h-8 w-8 text-yellow-500" />
          </div>
        </div>
        
        <div className="bg-purple-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600">Paid</p>
              <p className="text-2xl font-bold text-purple-700">{paidInvoices}</p>
            </div>
            <Building className="h-8 w-8 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search invoices..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {statuses.map(status => (
              <option key={status} value={status}>
                {status === 'All' ? 'All Statuses' : status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="overflow-hidden border border-gray-200 rounded-lg">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Invoice Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Supplier
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Project/Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredInvoices.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{invoice.invoiceNumber}</div>
                    <div className="text-sm text-gray-500">{invoice.contractClassification}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {invoice.supplier}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{getProjectName(invoice.contractId)}</div>
                    <div className="text-sm text-gray-500">{invoice.location}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 text-gray-400 mr-1" />
                      {new Date(invoice.date).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                    ${invoice.totalAmount.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
                      {invoice.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => openEditModal(invoice)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteInvoice(invoice.id)}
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

      {/* Invoice Form Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingInvoice(null);
        }}
        title={editingInvoice ? 'Edit Purchase Invoice' : 'Create New Purchase Invoice'}
        size="xl"
      >
        <PurchaseInvoiceForm
          invoice={editingInvoice || undefined}
          onSubmit={editingInvoice ? handleUpdateInvoice : handleCreateInvoice}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingInvoice(null);
          }}
        />
      </Modal>
    </div>
  );
};

export default PurchaseInvoice;