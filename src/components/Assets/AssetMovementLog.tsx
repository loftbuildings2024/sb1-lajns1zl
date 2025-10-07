import React, { useState } from 'react';
import { Calendar, MapPin, Plus, Edit, Trash2, Filter, Download, Truck, Wrench, FileText, Eye } from 'lucide-react';
import { Asset, AssetMovement } from '../../types';
import Modal from '../Common/Modal';
import AssetMovementForm from './AssetMovementForm';
import AssetTransactionStatement from './AssetTransactionStatement';

interface AssetMovementLogProps {
  assets: Asset[];
  onUpdateAssets: (assets: Asset[]) => void;
}

const AssetMovementLog: React.FC<AssetMovementLogProps> = ({ assets, onUpdateAssets }) => {
  const [selectedAsset, setSelectedAsset] = useState<string>('All');
  const [selectedProject, setSelectedProject] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [dateFrom, setDateFrom] = useState('2024-01-01');
  const [dateTo, setDateTo] = useState('2024-12-31');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isStatementModalOpen, setIsStatementModalOpen] = useState(false);
  const [editingMovement, setEditingMovement] = useState<AssetMovement | null>(null);
  const [selectedAssetForMovement, setSelectedAssetForMovement] = useState<Asset | null>(null);
  const [selectedAssetForStatement, setSelectedAssetForStatement] = useState<Asset | null>(null);

  // Get all movements from all assets
  const allMovements = assets.flatMap(asset => 
    asset.movementLog.map(movement => ({
      ...movement,
      assetName: asset.name,
      assetCategory: asset.category,
      monthlyDepreciation: asset.monthlyDepreciation,
      assetStatus: asset.status
    }))
  );

  // Filter movements
  const filteredMovements = allMovements.filter(movement => {
    const movementDate = new Date(movement.arrivalDate);
    const fromDate = new Date(dateFrom);
    const toDate = new Date(dateTo);
    
    const dateMatch = movementDate >= fromDate && movementDate <= toDate;
    const assetMatch = selectedAsset === 'All' || movement.assetId === selectedAsset;
    const projectMatch = selectedProject === 'All' || movement.projectId === selectedProject;
    const statusMatch = selectedStatus === 'All' || movement.movementType === selectedStatus;
    
    return dateMatch && assetMatch && projectMatch && statusMatch;
  });

  const assetOptions = [
    { value: 'All', label: 'All Assets' },
    ...assets.map(asset => ({ value: asset.id, label: asset.name }))
  ];

  const projectOptions = [
    { value: 'All', label: 'All Projects' },
    ...Array.from(new Set(allMovements.map(m => m.projectName).filter(Boolean))).map(name => ({
      value: name || '',
      label: name || ''
    }))
  ];

  const statusOptions = [
    { value: 'All', label: 'All Types' },
    { value: 'deployment', label: 'Deployment' },
    { value: 'transfer', label: 'Transfer' },
    { value: 'maintenance', label: 'Maintenance' },
    { value: 'return', label: 'Return' }
  ];

  const handleCreateMovement = (movementData: Omit<AssetMovement, 'id' | 'depreciationCharged'>) => {
    if (!selectedAssetForMovement) return;

    // Calculate depreciation based on period and asset status
    let depreciationCharged = 0;
    if (movementData.arrivalDate && movementData.departureDate) {
      const arrival = new Date(movementData.arrivalDate);
      const departure = new Date(movementData.departureDate);
      const daysDiff = Math.ceil((departure.getTime() - arrival.getTime()) / (1000 * 60 * 60 * 24));
      const monthsDiff = daysDiff / 30.44;
      
      // If maintenance and asset is set to exclude maintenance costs, don't charge depreciation
      if (movementData.movementType === 'maintenance' && selectedAssetForMovement.status === 'maintenance') {
        depreciationCharged = 0; // Maintenance costs excluded
      } else {
        depreciationCharged = monthsDiff * selectedAssetForMovement.monthlyDepreciation;
      }
    }

    const newMovement: AssetMovement = {
      ...movementData,
      id: Date.now().toString(),
      depreciationCharged
    };

    // Update asset status based on movement type
    let newStatus: Asset['status'] = selectedAssetForMovement.status;
    if (movementData.movementType === 'maintenance') {
      newStatus = 'maintenance';
    } else if (movementData.movementType === 'deployment' || movementData.movementType === 'transfer') {
      newStatus = 'operating';
    } else if (movementData.movementType === 'return') {
      newStatus = 'available';
    }

    const updatedAssets = assets.map(asset => 
      asset.id === selectedAssetForMovement.id
        ? { 
            ...asset, 
            movementLog: [...asset.movementLog, newMovement],
            currentProject: movementData.projectId === 'maintenance' ? undefined : movementData.projectId,
            status: newStatus
          }
        : asset
    );

    onUpdateAssets(updatedAssets);
    setIsModalOpen(false);
    setSelectedAssetForMovement(null);
  };

  const handleUpdateMovement = (movementData: Omit<AssetMovement, 'id' | 'depreciationCharged'>) => {
    if (!editingMovement || !selectedAssetForMovement) return;

    // Calculate depreciation
    let depreciationCharged = 0;
    if (movementData.arrivalDate && movementData.departureDate) {
      const arrival = new Date(movementData.arrivalDate);
      const departure = new Date(movementData.departureDate);
      const daysDiff = Math.ceil((departure.getTime() - arrival.getTime()) / (1000 * 60 * 60 * 24));
      const monthsDiff = daysDiff / 30.44;
      
      if (movementData.movementType === 'maintenance' && selectedAssetForMovement.status === 'maintenance') {
        depreciationCharged = 0;
      } else {
        depreciationCharged = monthsDiff * selectedAssetForMovement.monthlyDepreciation;
      }
    }

    const updatedMovement: AssetMovement = {
      ...movementData,
      id: editingMovement.id,
      depreciationCharged
    };

    const updatedAssets = assets.map(asset => 
      asset.id === selectedAssetForMovement.id
        ? { 
            ...asset, 
            movementLog: asset.movementLog.map(m => 
              m.id === editingMovement.id ? updatedMovement : m
            )
          }
        : asset
    );

    onUpdateAssets(updatedAssets);
    setIsModalOpen(false);
    setEditingMovement(null);
    setSelectedAssetForMovement(null);
  };

  const handleDeleteMovement = (movementId: string, assetId: string) => {
    if (confirm('Are you sure you want to delete this movement record?')) {
      const updatedAssets = assets.map(asset => 
        asset.id === assetId
          ? { ...asset, movementLog: asset.movementLog.filter(m => m.id !== movementId) }
          : asset
      );
      onUpdateAssets(updatedAssets);
    }
  };

  const openCreateModal = (asset: Asset) => {
    setSelectedAssetForMovement(asset);
    setEditingMovement(null);
    setIsModalOpen(true);
  };

  const openEditModal = (movement: AssetMovement) => {
    const asset = assets.find(a => a.id === movement.assetId);
    if (asset) {
      setSelectedAssetForMovement(asset);
      setEditingMovement(movement);
      setIsModalOpen(true);
    }
  };

  const openStatementModal = (assetId: string) => {
    const asset = assets.find(a => a.id === assetId);
    if (asset) {
      setSelectedAssetForStatement(asset);
      setIsStatementModalOpen(true);
    }
  };

  const exportMovementLog = () => {
    const printContent = document.getElementById('movement-log-content');
    if (printContent) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Asset Movement Log Report</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: left; font-size: 12px; }
                th { background-color: #f2f2f2; }
                .header { text-align: center; margin-bottom: 20px; }
              </style>
            </head>
            <body>
              <div class="header">
                <h1>Asset Movement Log Report</h1>
                <p>Period: ${dateFrom} to ${dateTo}</p>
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

  const getMovementTypeIcon = (type: AssetMovement['movementType']) => {
    switch (type) {
      case 'maintenance': return <Wrench className="h-4 w-4 text-orange-500" />;
      case 'deployment': return <Truck className="h-4 w-4 text-blue-500" />;
      case 'transfer': return <MapPin className="h-4 w-4 text-purple-500" />;
      case 'return': return <Truck className="h-4 w-4 text-green-500" />;
      default: return <Truck className="h-4 w-4 text-gray-500" />;
    }
  };

  const getMovementTypeColor = (type: AssetMovement['movementType']) => {
    switch (type) {
      case 'deployment': return 'bg-blue-100 text-blue-800';
      case 'transfer': return 'bg-purple-100 text-purple-800';
      case 'maintenance': return 'bg-orange-100 text-orange-800';
      case 'return': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Calculate summary statistics
  const totalMovements = filteredMovements.length;
  const totalDepreciation = filteredMovements.reduce((sum, m) => sum + m.depreciationCharged, 0);
  const operationalMovements = filteredMovements.filter(m => m.movementType !== 'maintenance').length;
  const maintenanceMovements = filteredMovements.filter(m => m.movementType === 'maintenance').length;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Asset Movement Log</h3>
          <p className="text-gray-500">Track asset deployments, transfers, and maintenance with automatic depreciation calculation</p>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={exportMovementLog}
            className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg text-sm flex items-center space-x-1"
          >
            <Download className="h-4 w-4" />
            <span>Export Log</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">Total Movements</p>
              <p className="text-2xl font-bold text-blue-700">{totalMovements}</p>
            </div>
            <Truck className="h-8 w-8 text-blue-500" />
          </div>
        </div>
        
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">Operational</p>
              <p className="text-2xl font-bold text-green-700">{operationalMovements}</p>
            </div>
            <Truck className="h-8 w-8 text-green-500" />
          </div>
        </div>
        
        <div className="bg-orange-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-orange-600">Maintenance</p>
              <p className="text-2xl font-bold text-orange-700">{maintenanceMovements}</p>
            </div>
            <Wrench className="h-8 w-8 text-orange-500" />
          </div>
        </div>
        
        <div className="bg-purple-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600">Total Depreciation</p>
              <p className="text-2xl font-bold text-purple-700">${totalDepreciation.toLocaleString()}</p>
            </div>
            <Calendar className="h-8 w-8 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Asset</label>
            <select
              value={selectedAsset}
              onChange={(e) => setSelectedAsset(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {assetOptions.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Project</label>
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {projectOptions.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Movement Type</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {statusOptions.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Quick Add Movement Buttons */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-gray-700 mb-3">Quick Add Movement</h4>
        <div className="flex flex-wrap gap-2">
          {assets.map(asset => (
            <button
              key={asset.id}
              onClick={() => openCreateModal(asset)}
              className={`px-3 py-1 rounded-lg text-sm flex items-center space-x-1 transition-colors ${
                asset.status === 'operating' ? 'bg-blue-600 hover:bg-blue-700 text-white' :
                asset.status === 'maintenance' ? 'bg-orange-600 hover:bg-orange-700 text-white' :
                'bg-green-600 hover:bg-green-700 text-white'
              }`}
            >
              <Plus className="h-3 w-3" />
              <span>{asset.name}</span>
              <span className="text-xs opacity-75">({asset.status})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Movement Log Table */}
      <div id="movement-log-content" className="overflow-hidden border border-gray-200 rounded-lg">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Asset</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Movement Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">From/To</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Project</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Period</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Depreciation</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredMovements.map((movement) => {
                const daysDiff = movement.departureDate 
                  ? Math.ceil((new Date(movement.departureDate).getTime() - new Date(movement.arrivalDate).getTime()) / (1000 * 60 * 60 * 24))
                  : Math.ceil((new Date().getTime() - new Date(movement.arrivalDate).getTime()) / (1000 * 60 * 60 * 24));
                
                return (
                  <tr key={movement.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{movement.assetName}</div>
                      <div className="text-sm text-gray-500">{movement.assetCategory}</div>
                      <div className={`text-xs px-2 py-1 rounded-full inline-block mt-1 ${
                        movement.assetStatus === 'operating' ? 'bg-green-100 text-green-800' :
                        movement.assetStatus === 'maintenance' ? 'bg-orange-100 text-orange-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {movement.assetStatus}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        {getMovementTypeIcon(movement.movementType)}
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getMovementTypeColor(movement.movementType)}`}>
                          {movement.movementType}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <div className="flex items-center space-x-2">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <div>
                          {movement.fromLocation && <div className="text-gray-500">From: {movement.fromLocation}</div>}
                          <div>To: {movement.toLocation}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {movement.projectName || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <div>
                          <div>{new Date(movement.arrivalDate).toLocaleDateString()}</div>
                          {movement.departureDate && (
                            <div className="text-gray-500">to {new Date(movement.departureDate).toLocaleDateString()}</div>
                          )}
                          <div className="text-xs text-gray-500">{daysDiff} days</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="text-orange-600">${movement.depreciationCharged.toLocaleString()}</div>
                      {movement.movementType === 'maintenance' && movement.depreciationCharged === 0 && (
                        <div className="text-xs text-gray-500">Excluded</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => openStatementModal(movement.assetId)}
                          className="text-purple-600 hover:text-purple-900"
                          title="View Asset Statement"
                        >
                          <FileText className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => openEditModal(movement)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Edit Movement"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteMovement(movement.id, movement.assetId)}
                          className="text-red-600 hover:text-red-900"
                          title="Delete Movement"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Movement Form Modal */}
      {selectedAssetForMovement && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingMovement(null);
            setSelectedAssetForMovement(null);
          }}
          title={editingMovement ? 'Edit Asset Movement' : `Record Movement - ${selectedAssetForMovement.name}`}
          size="lg"
        >
          <AssetMovementForm
            assetId={selectedAssetForMovement.id}
            assetName={selectedAssetForMovement.name}
            monthlyDepreciation={selectedAssetForMovement.monthlyDepreciation}
            movement={editingMovement || undefined}
            onSubmit={editingMovement ? handleUpdateMovement : handleCreateMovement}
            onCancel={() => {
              setIsModalOpen(false);
              setEditingMovement(null);
              setSelectedAssetForMovement(null);
            }}
          />
        </Modal>
      )}

      {/* Asset Transaction Statement Modal */}
      {selectedAssetForStatement && (
        <AssetTransactionStatement
          isOpen={isStatementModalOpen}
          onClose={() => {
            setIsStatementModalOpen(false);
            setSelectedAssetForStatement(null);
          }}
          asset={selectedAssetForStatement}
        />
      )}
    </div>
  );
};

export default AssetMovementLog;