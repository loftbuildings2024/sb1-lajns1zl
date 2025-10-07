import React, { useState } from 'react';
import { Calendar, Filter, Download, FileText, Search, DollarSign, MapPin, Wrench, Truck } from 'lucide-react';
import Modal from '../Common/Modal';
import { Asset, AssetMovement } from '../../types';
import { mockProjects } from '../../data/mockData';

interface AssetTransactionStatementProps {
  isOpen: boolean;
  onClose: () => void;
  asset: Asset;
}

const AssetTransactionStatement: React.FC<AssetTransactionStatementProps> = ({
  isOpen,
  onClose,
  asset
}) => {
  const [dateFrom, setDateFrom] = useState('2024-01-01');
  const [dateTo, setDateTo] = useState('2024-12-31');
  const [selectedProject, setSelectedProject] = useState('All');
  const [transactionType, setTransactionType] = useState('All');

  // Filter movements based on criteria
  const filteredMovements = asset.movementLog.filter(movement => {
    const movementDate = new Date(movement.arrivalDate);
    const fromDate = new Date(dateFrom);
    const toDate = new Date(dateTo);
    
    const dateMatch = movementDate >= fromDate && movementDate <= toDate;
    const projectMatch = selectedProject === 'All' || movement.projectId === selectedProject;
    const typeMatch = transactionType === 'All' || movement.movementType === transactionType;
    
    return dateMatch && projectMatch && typeMatch;
  });

  const projects = ['All', ...mockProjects.map(p => ({ id: p.id, name: p.name }))];
  const transactionTypes = ['All', 'deployment', 'transfer', 'maintenance', 'return'];

  // Calculate totals for the filtered period
  const totalDays = filteredMovements.reduce((sum, movement) => {
    const startDate = new Date(movement.arrivalDate);
    const endDate = movement.departureDate ? new Date(movement.departureDate) : new Date();
    const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    return sum + days;
  }, 0);

  const totalDepreciation = filteredMovements.reduce((sum, movement) => sum + movement.depreciationCharged, 0);

  const operationalDays = filteredMovements
    .filter(m => m.movementType !== 'maintenance')
    .reduce((sum, movement) => {
      const startDate = new Date(movement.arrivalDate);
      const endDate = movement.departureDate ? new Date(movement.departureDate) : new Date();
      const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
      return sum + days;
    }, 0);

  const maintenanceDays = filteredMovements
    .filter(m => m.movementType === 'maintenance')
    .reduce((sum, movement) => {
      const startDate = new Date(movement.arrivalDate);
      const endDate = movement.departureDate ? new Date(movement.departureDate) : new Date();
      const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
      return sum + days;
    }, 0);

  const exportStatement = () => {
    const printContent = document.getElementById('asset-statement-content');
    if (printContent) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Asset Transaction Statement - ${asset.name}</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                th { background-color: #f2f2f2; }
                .header { text-align: center; margin-bottom: 20px; }
                .summary { margin: 20px 0; }
                .summary div { margin: 5px 0; }
              </style>
            </head>
            <body>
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

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Asset Transaction Statement - ${asset.name}`}
      size="xl"
    >
      <div id="asset-statement-content" className="space-y-6">
        {/* Statement Header */}
        <div className="bg-gray-50 p-6 rounded-lg">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-xl font-bold text-gray-900">{asset.name}</h3>
              <p className="text-gray-600">Category: {asset.category}</p>
              <p className="text-sm text-gray-500">Purchase Date: {new Date(asset.purchaseDate).toLocaleDateString()}</p>
              <p className="text-sm text-gray-500">Monthly Depreciation: ${asset.monthlyDepreciation.toLocaleString()}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Statement Period</p>
              <p className="font-semibold">{dateFrom} to {dateTo}</p>
              <p className="text-sm text-gray-500 mt-2">Current Status</p>
              <p className={`text-lg font-bold ${
                asset.status === 'operating' ? 'text-green-600' :
                asset.status === 'maintenance' ? 'text-orange-600' :
                'text-blue-600'
              }`}>
                {asset.status.charAt(0).toUpperCase() + asset.status.slice(1)}
              </p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Project</label>
              <select
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {projects.map(project => (
                  <option key={typeof project === 'string' ? project : project.id} 
                          value={typeof project === 'string' ? project : project.id}>
                    {typeof project === 'string' ? project : project.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Transaction Type</label>
              <select
                value={transactionType}
                onChange={(e) => setTransactionType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {transactionTypes.map(type => (
                  <option key={type} value={type}>
                    {type === 'All' ? 'All Types' : type.charAt(0).toUpperCase() + type.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm font-medium text-blue-600">Total Days</p>
            <p className="text-xl font-bold text-blue-700">{totalDays}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm font-medium text-green-600">Operational Days</p>
            <p className="text-xl font-bold text-green-700">{operationalDays}</p>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg">
            <p className="text-sm font-medium text-orange-600">Maintenance Days</p>
            <p className="text-xl font-bold text-orange-700">{maintenanceDays}</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <p className="text-sm font-medium text-purple-600">Total Depreciation</p>
            <p className="text-xl font-bold text-purple-700">${totalDepreciation.toLocaleString()}</p>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h4 className="font-semibold text-gray-900">Movement History ({filteredMovements.length} transactions)</h4>
            <button
              onClick={exportStatement}
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg text-sm flex items-center space-x-1"
            >
              <Download className="h-3 w-3" />
              <span>Print Statement</span>
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">From/To Location</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Project</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Period</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Depreciation</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Notes</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredMovements.map((movement) => {
                  const daysDiff = movement.departureDate 
                    ? Math.ceil((new Date(movement.departureDate).getTime() - new Date(movement.arrivalDate).getTime()) / (1000 * 60 * 60 * 24))
                    : Math.ceil((new Date().getTime() - new Date(movement.arrivalDate).getTime()) / (1000 * 60 * 60 * 24));
                  
                  return (
                    <tr key={movement.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 text-gray-400 mr-1" />
                          {new Date(movement.arrivalDate).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          {getMovementTypeIcon(movement.movementType)}
                          <span className="text-sm text-gray-900">{movement.movementType}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        <div>
                          {movement.fromLocation && <div className="text-gray-500">From: {movement.fromLocation}</div>}
                          <div>To: {movement.toLocation}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {movement.projectName || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div>
                          <div>{daysDiff} days</div>
                          {movement.departureDate && (
                            <div className="text-xs text-gray-500">
                              to {new Date(movement.departureDate).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-orange-600">
                        ${movement.depreciationCharged.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {movement.notes || '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Cost Analysis */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-medium text-gray-900 mb-3">Cost Analysis for Selected Period</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-gray-700 font-medium">Operational Cost:</span>
              <span className="ml-2 font-bold text-green-900">
                ${(operationalDays * (asset.monthlyDepreciation / 30.44)).toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-gray-700 font-medium">Maintenance Cost:</span>
              <span className="ml-2 font-bold text-orange-900">
                ${(maintenanceDays * (asset.monthlyDepreciation / 30.44)).toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-gray-700 font-medium">Total Asset Cost:</span>
              <span className="ml-2 font-bold text-purple-900">
                ${totalDepreciation.toLocaleString()}
              </span>
            </div>
          </div>
          <p className="text-xs text-gray-600 mt-2">
            * Operational costs are charged to projects. Maintenance costs may be excluded based on asset status settings.
          </p>
        </div>
      </div>
    </Modal>
  );
};

export default AssetTransactionStatement;