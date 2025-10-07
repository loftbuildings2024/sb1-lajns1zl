import React, { useState } from 'react';
import { Plus, Trash2, Info } from 'lucide-react';
import FormField from '../Common/FormField';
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

interface PurchaseInvoiceFormProps {
  invoice?: PurchaseInvoice;
  onSubmit: (invoice: Omit<PurchaseInvoice, 'id'>) => void;
  onCancel: () => void;
}

const PurchaseInvoiceForm: React.FC<PurchaseInvoiceFormProps> = ({ invoice, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    invoiceNumber: invoice?.invoiceNumber || '',
    supplier: invoice?.supplier || '',
    location: invoice?.location || '',
    contractId: invoice?.contractId || '',
    contractClassification: invoice?.contractClassification || '',
    date: invoice?.date || new Date().toISOString().split('T')[0],
    status: invoice?.status || 'draft'
  });

  const [items, setItems] = useState<PurchaseInvoiceItem[]>(invoice?.items || []);
  const [newSupplier, setNewSupplier] = useState('');
  const [showNewSupplierInput, setShowNewSupplierInput] = useState(false);

  const suppliers = ['MetalWorks Inc', 'ConcretePlus Ltd', 'PowerLine Supply', 'BuildMart Co'];
  const contractClassifications = [
    'Materials Supply',
    'Equipment Rental',
    'Service Contract',
    'Subcontractor Agreement'
  ];

  const statusOptions = [
    { value: 'draft', label: 'Draft' },
    { value: 'approved', label: 'Approved' },
    { value: 'paid', label: 'Paid' }
  ];

  const projectOptions = mockProjects.map(project => ({
    value: project.id,
    label: project.name
  }));

  const materialOptions = mockMaterials.map(material => ({
    value: material.id,
    label: `${material.name} (${material.supplier})`
  }));

  const addNewSupplier = () => {
    if (newSupplier.trim()) {
      suppliers.push(newSupplier);
      setFormData({ ...formData, supplier: newSupplier });
      setNewSupplier('');
      setShowNewSupplierInput(false);
    }
  };

  const addItem = () => {
    const newItem: PurchaseInvoiceItem = {
      materialId: '',
      materialName: '',
      quantity: 0,
      unitCost: 0,
      totalCost: 0
    };
    setItems([...items, newItem]);
  };

  const updateItem = (index: number, field: keyof PurchaseInvoiceItem, value: any) => {
    const updatedItems = [...items];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    
    if (field === 'materialId') {
      const material = mockMaterials.find(m => m.id === value);
      if (material) {
        updatedItems[index].materialName = material.name;
        updatedItems[index].unitCost = material.unitCost;
        updatedItems[index].lastPurchasePrice = material.unitCost - 5; // Mock last purchase price
      }
    }
    
    if (field === 'quantity' || field === 'unitCost') {
      updatedItems[index].totalCost = updatedItems[index].quantity * updatedItems[index].unitCost;
    }
    
    setItems(updatedItems);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const totalAmount = items.reduce((sum, item) => sum + item.totalCost, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      items,
      totalAmount
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Invoice Header */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Invoice Number"
          value={formData.invoiceNumber}
          onChange={(value) => setFormData({ ...formData, invoiceNumber: value as string })}
          placeholder="INV-2024-XXX"
          required
        />
        <FormField
          label="Date"
          type="date"
          value={formData.date}
          onChange={(value) => setFormData({ ...formData, date: value as string })}
          required
        />
      </div>

      {/* Supplier Selection */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">Supplier</label>
        <div className="flex space-x-2">
          <select
            value={formData.supplier}
            onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="">Select Supplier</option>
            {suppliers.map(supplier => (
              <option key={supplier} value={supplier}>{supplier}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setShowNewSupplierInput(true)}
            className="px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        
        {showNewSupplierInput && (
          <div className="flex space-x-2 mt-2">
            <input
              type="text"
              value={newSupplier}
              onChange={(e) => setNewSupplier(e.target.value)}
              placeholder="New supplier name..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="button"
              onClick={addNewSupplier}
              className="px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => {
                setShowNewSupplierInput(false);
                setNewSupplier('');
              }}
              className="px-3 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg text-sm"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Location and Contract */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Project/Contract"
          type="select"
          value={formData.contractId}
          onChange={(value) => setFormData({ ...formData, contractId: value as string })}
          options={projectOptions}
          required
        />
        <FormField
          label="Contract Classification"
          type="select"
          value={formData.contractClassification}
          onChange={(value) => setFormData({ ...formData, contractClassification: value as string })}
          options={contractClassifications.map(c => ({ value: c, label: c }))}
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Location"
          value={formData.location}
          onChange={(value) => setFormData({ ...formData, location: value as string })}
          placeholder="Project site or delivery location"
          required
        />
        <FormField
          label="Status"
          type="select"
          value={formData.status}
          onChange={(value) => setFormData({ ...formData, status: value as PurchaseInvoice['status'] })}
          options={statusOptions}
          required
        />
      </div>

      {/* Invoice Items */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h4 className="text-lg font-medium text-gray-900">Invoice Items</h4>
          <button
            type="button"
            onClick={addItem}
            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg text-sm flex items-center space-x-1"
          >
            <Plus className="h-3 w-3" />
            <span>Add Item</span>
          </button>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No items added yet. Click "Add Item" to start.
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                <div className="grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Material</label>
                    <select
                      value={item.materialId}
                      onChange={(e) => updateItem(index, 'materialId', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="">Select Material</option>
                      {materialOptions.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => updateItem(index, 'quantity', Number(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Unit Cost</label>
                    <input
                      type="number"
                      step="0.01"
                      value={item.unitCost}
                      onChange={(e) => updateItem(index, 'unitCost', Number(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Total</label>
                    <div className="px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg text-gray-900 font-medium">
                      ${item.totalCost.toLocaleString()}
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    {item.lastPurchasePrice && (
                      <div className="flex items-center text-xs text-blue-600">
                        <Info className="h-3 w-3 mr-1" />
                        Last: ${item.lastPurchasePrice}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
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

        {/* Total Amount */}
        {items.length > 0 && (
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="text-lg font-medium text-gray-900">Total Amount:</span>
              <span className="text-2xl font-bold text-blue-600">${totalAmount.toLocaleString()}</span>
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
        >
          {invoice ? 'Update Invoice' : 'Create Invoice'}
        </button>
      </div>
    </form>
  );
};

export default PurchaseInvoiceForm;