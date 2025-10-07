import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Plus, Edit, Trash2, Wrench } from 'lucide-react';
import Modal from '../Common/Modal';
import ServiceForm from './ServiceForm';

interface Service {
  id: string;
  name: string;
  description: string;
  unitCost: number;
  unit: string;
  category: string;
}

interface ServiceCategory {
  id: string;
  name: string;
  services: Service[];
  expanded: boolean;
}

interface ServiceTreeProps {
  onNavigate?: (tab: string) => void;
}

const ServiceTree: React.FC<ServiceTreeProps> = ({ onNavigate }) => {
  const [categories, setCategories] = useState<ServiceCategory[]>([
    {
      id: '1',
      name: 'Construction Services',
      services: [
        { id: '1', name: 'Excavation', description: 'Site excavation and preparation', unitCost: 45, unit: 'cubic meter', category: 'Construction Services' },
        { id: '2', name: 'Concrete Pouring', description: 'Concrete mixing and pouring', unitCost: 120, unit: 'cubic meter', category: 'Construction Services' }
      ],
      expanded: true
    },
    {
      id: '2',
      name: 'Electrical Services',
      services: [
        { id: '3', name: 'Wiring Installation', description: 'Electrical wiring and connections', unitCost: 25, unit: 'meter', category: 'Electrical Services' },
        { id: '4', name: 'Panel Installation', description: 'Electrical panel setup', unitCost: 350, unit: 'piece', category: 'Electrical Services' }
      ],
      expanded: false
    },
    {
      id: '3',
      name: 'Plumbing Services',
      services: [
        { id: '5', name: 'Pipe Installation', description: 'Water and drainage pipe installation', unitCost: 18, unit: 'meter', category: 'Plumbing Services' }
      ],
      expanded: false
    }
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [showNewCategoryInput, setShowNewCategoryInput] = useState(false);

  const toggleCategory = (categoryId: string) => {
    setCategories(categories.map(cat => 
      cat.id === categoryId ? { ...cat, expanded: !cat.expanded } : cat
    ));
  };

  const addNewCategory = () => {
    if (newCategoryName.trim()) {
      const newCategory: ServiceCategory = {
        id: (categories.length + 1).toString(),
        name: newCategoryName,
        services: [],
        expanded: true
      };
      setCategories([...categories, newCategory]);
      setNewCategoryName('');
      setShowNewCategoryInput(false);
    }
  };

  const deleteCategory = (categoryId: string) => {
    if (confirm('Are you sure you want to delete this category?')) {
      setCategories(categories.filter(cat => cat.id !== categoryId));
    }
  };

  const openAddServiceModal = (categoryName: string) => {
    setSelectedCategory(categoryName);
    setEditingService(null);
    setIsModalOpen(true);
  };

  const openEditServiceModal = (service: Service) => {
    setEditingService(service);
    setIsModalOpen(true);
  };

  const handleServiceSubmit = (serviceData: Omit<Service, 'id'>) => {
    if (editingService) {
      // Update existing service
      setCategories(categories.map(cat => ({
        ...cat,
        services: cat.services.map(s => 
          s.id === editingService.id ? { ...serviceData, id: editingService.id } : s
        )
      })));
    } else {
      // Add new service
      const newService: Service = {
        ...serviceData,
        id: Date.now().toString(),
        category: selectedCategory
      };
      setCategories(categories.map(cat => 
        cat.name === selectedCategory 
          ? { ...cat, services: [...cat.services, newService] }
          : cat
      ));
    }
    setIsModalOpen(false);
    setEditingService(null);
  };

  const deleteService = (serviceId: string) => {
    if (confirm('Are you sure you want to delete this service?')) {
      setCategories(categories.map(cat => ({
        ...cat,
        services: cat.services.filter(s => s.id !== serviceId)
      })));
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Service Categories</h3>
        <button
          onClick={() => setShowNewCategoryInput(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg text-sm font-medium transition-colors flex items-center space-x-1"
        >
          <Plus className="h-3 w-3" />
          <span>Add Category</span>
        </button>
      </div>

      {showNewCategoryInput && (
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <div className="flex space-x-2">
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="Category name..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={addNewCategory}
              className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg text-sm"
            >
              Add
            </button>
            <button
              onClick={() => {
                setShowNewCategoryInput(false);
                setNewCategoryName('');
              }}
              className="bg-gray-500 hover:bg-gray-600 text-white px-3 py-2 rounded-lg text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {categories.map((category) => (
          <div key={category.id} className="border border-gray-200 rounded-lg">
            <div className="flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 cursor-pointer">
              <div 
                className="flex items-center space-x-2 flex-1"
                onClick={() => toggleCategory(category.id)}
              >
                {category.expanded ? (
                  <ChevronDown className="h-4 w-4 text-gray-500" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-gray-500" />
                )}
                <Wrench className="h-4 w-4 text-green-500" />
                <span className="font-medium text-gray-900">{category.name}</span>
                <span className="text-sm text-gray-500">({category.services.length} services)</span>
              </div>
              <div className="flex space-x-1">
                <button
                  onClick={() => openAddServiceModal(category.name)}
                  className="p-1 hover:bg-gray-200 rounded"
                >
                  <Plus className="h-3 w-3 text-gray-600" />
                </button>
                <button
                  onClick={() => deleteCategory(category.id)}
                  className="p-1 hover:bg-gray-200 rounded"
                >
                  <Trash2 className="h-3 w-3 text-red-600" />
                </button>
              </div>
            </div>

            {category.expanded && (
              <div className="p-3 space-y-2">
                {category.services.length === 0 ? (
                  <p className="text-gray-500 text-sm italic">No services in this category</p>
                ) : (
                  category.services.map((service) => (
                    <div key={service.id} className="flex items-center justify-between p-2 bg-white border border-gray-100 rounded hover:bg-gray-50">
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">{service.name}</div>
                        <div className="text-sm text-gray-500">
                          {service.description} • ${service.unitCost}/{service.unit}
                        </div>
                      </div>
                      <div className="flex space-x-1">
                        <button
                          onClick={() => openEditServiceModal(service)}
                          className="p-1 hover:bg-gray-200 rounded"
                        >
                          <Edit className="h-3 w-3 text-blue-600" />
                        </button>
                        <button
                          onClick={() => deleteService(service.id)}
                          className="p-1 hover:bg-gray-200 rounded"
                        >
                          <Trash2 className="h-3 w-3 text-red-600" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingService(null);
        }}
        title={editingService ? 'Edit Service' : `Add Service to ${selectedCategory}`}
        size="lg"
      >
        <ServiceForm
          service={editingService || undefined}
          onSubmit={handleServiceSubmit}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingService(null);
          }}
          defaultCategory={selectedCategory}
        />
      </Modal>
    </div>
  );
};

export default ServiceTree;