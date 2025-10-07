import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Plus, Edit, Trash2, Package } from 'lucide-react';
import Modal from '../Common/Modal';
import MaterialForm from './MaterialForm';
import { Material } from '../../types';

interface MaterialCategory {
  id: string;
  name: string;
  materials: Material[];
  expanded: boolean;
}

interface MaterialTreeProps {
  materials: Material[];
  onUpdateMaterials: (materials: Material[]) => void;
  onNavigate?: (tab: string) => void;
}

const MaterialTree: React.FC<MaterialTreeProps> = ({ materials, onUpdateMaterials, onNavigate }) => {
  const [categories, setCategories] = useState<MaterialCategory[]>([
    {
      id: '1',
      name: 'Structural Materials',
      materials: materials.filter(m => m.category === 'Structural'),
      expanded: true
    },
    {
      id: '2',
      name: 'Foundation Materials',
      materials: materials.filter(m => m.category === 'Foundation'),
      expanded: true
    },
    {
      id: '3',
      name: 'Electrical Materials',
      materials: materials.filter(m => m.category === 'Electrical'),
      expanded: false
    },
    {
      id: '4',
      name: 'Plumbing Materials',
      materials: materials.filter(m => m.category === 'Plumbing'),
      expanded: false
    },
    {
      id: '5',
      name: 'HVAC Materials',
      materials: materials.filter(m => m.category === 'HVAC'),
      expanded: false
    },
    {
      id: '6',
      name: 'Finishing Materials',
      materials: materials.filter(m => m.category === 'Finishing'),
      expanded: false
    }
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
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
      const newCategory: MaterialCategory = {
        id: (categories.length + 1).toString(),
        name: newCategoryName,
        materials: [],
        expanded: true
      };
      setCategories([...categories, newCategory]);
      setNewCategoryName('');
      setShowNewCategoryInput(false);
    }
  };

  const deleteCategory = (categoryId: string) => {
    if (confirm('Are you sure you want to delete this category? All materials in this category will be moved to "Uncategorized".')) {
      setCategories(categories.filter(cat => cat.id !== categoryId));
    }
  };

  const openAddMaterialModal = (categoryName: string) => {
    setSelectedCategory(categoryName);
    setEditingMaterial(null);
    setIsModalOpen(true);
  };

  const openEditMaterialModal = (material: Material) => {
    setEditingMaterial(material);
    setIsModalOpen(true);
  };

  const handleMaterialSubmit = (materialData: Omit<Material, 'id'>) => {
    if (editingMaterial) {
      // Update existing material
      const updatedMaterials = materials.map(m => 
        m.id === editingMaterial.id ? { ...materialData, id: editingMaterial.id } : m
      );
      onUpdateMaterials(updatedMaterials);
    } else {
      // Add new material
      const newMaterial: Material = {
        ...materialData,
        id: (materials.length + 1).toString(),
        category: selectedCategory
      };
      onUpdateMaterials([...materials, newMaterial]);
    }
    setIsModalOpen(false);
    setEditingMaterial(null);
  };

  const deleteMaterial = (materialId: string) => {
    if (confirm('Are you sure you want to delete this material?')) {
      onUpdateMaterials(materials.filter(m => m.id !== materialId));
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Material Categories</h3>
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
                <Package className="h-4 w-4 text-blue-500" />
                <span className="font-medium text-gray-900">{category.name}</span>
                <span className="text-sm text-gray-500">({category.materials.length} items)</span>
              </div>
              <div className="flex space-x-1">
                <button
                  onClick={() => openAddMaterialModal(category.name)}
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
                {category.materials.length === 0 ? (
                  <p className="text-gray-500 text-sm italic">No materials in this category</p>
                ) : (
                  category.materials.map((material) => (
                    <div key={material.id} className="flex items-center justify-between p-2 bg-white border border-gray-100 rounded hover:bg-gray-50">
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">{material.name}</div>
                        <div className="text-sm text-gray-500">
                          {material.supplier} • {material.quantity} {material.unit} • ${material.unitCost}/unit
                        </div>
                      </div>
                      <div className="flex space-x-1">
                        <button
                          onClick={() => openEditMaterialModal(material)}
                          className="p-1 hover:bg-gray-200 rounded"
                        >
                          <Edit className="h-3 w-3 text-blue-600" />
                        </button>
                        <button
                          onClick={() => deleteMaterial(material.id)}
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
          setEditingMaterial(null);
        }}
        title={editingMaterial ? 'Edit Material' : `Add Material to ${selectedCategory}`}
        size="lg"
      >
        <MaterialForm
          material={editingMaterial || undefined}
          onSubmit={handleMaterialSubmit}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingMaterial(null);
          }}
          defaultCategory={selectedCategory}
        />
      </Modal>
    </div>
  );
};

export default MaterialTree;