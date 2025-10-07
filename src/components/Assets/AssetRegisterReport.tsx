import React, { useState } from 'react';
import { Download, Filter, Calendar, DollarSign, MapPin, Wrench } from 'lucide-react';
import { Asset, AssetRegisterReport as AssetRegisterReportType } from '../../types';

interface AssetRegisterReportProps {
  assets: Asset[];
}

const AssetRegisterReport: React.FC<AssetRegisterReportProps> = ({ assets }) => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [dateFrom, setDateFrom] = useState('2024-01-01');
  const [dateTo, setDateTo] = useState('2024-12-31');

  // Generate register report data
  const generateRegisterData = (): AssetRegisterReportType[] => {
    return assets.map(asset => {
      const movements = asset.movementLog.filter(m => {
        const movementDate = new Date(m.arrivalDate);
        return movementDate >= new Date(dateFrom) && movementDate <= new Date(dateTo);
      });

      const maintenanceRecords = asset.maintenanceLog.filter(m => {
        const maintenanceDate = new Date(m.startDate);
        return maintenanceDate >= new Date(dateFrom) && maintenanceDate <= new Date(dateTo);
      });

      // Calculate utilization days (operating time)
      const utilizationDays = movements.reduce((total, movement) => {
        if (movement.movementType === 'maintenance') return total;
        
        const startDate = new Date(movement.arrivalDate);
        const endDate = movement.departureDate ? new Date(movement.departureDate) : new Date();
        const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
        return total + days;
      }, 0);

      // Calculate maintenance days
      const maintenanceDays = maintenanceRecords.reduce((total, maintenance) => {
        const startDate = new Date(maintenance.startDate);
        const endDate = maintenance.endDate ? new Date(maintenance.endDate) : new Date();
        const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
        return total + days;
      }, 0);

      // Calculate total depreciation charged
      const totalDepreciation = movements.reduce((total, movement) => total + movement.depreciationCharged, 0);

      // Get current location
      const lastMovement = asset.movementLog[asset.movementLog.length - 1];
      const currentLocation = lastMovement ? lastMovement.toLocation : 'Warehouse';

      return {
        assetId: asset.id,
        assetName: asset.name,
        category: asset.category,
        purchaseDate: asset.purchaseDate,
        purchaseCost: asset.purchaseCost,
        currentValue: asset.currentValue,
        totalDepreciation,
        currentLocation,
        status: asset.status,
        utilizationDays,
        maintenanceDays,
        totalMovements: movements.length
      };
    });
  };

  const registerData = generateRegisterData();

  // Filter data
  const filteredData = registerData.filter(item => {
    const categoryMatch = selectedCategory === 'All' || item.category === selectedCategory;
    const statusMatch = selectedStatus === 'All' || item.status === selectedStatus;
    return categoryMatch && statusMatch;
  });

  const categories = ['All', ...new Set(assets.map(a => a.category))];
  const statuses = ['All', 'available', 'operating', 'maintenance'];

  const exportReport = () => {
    // In real app, this would generate and download a comprehensive report
    const printContent = document.getElementById('register-content');
    if (printContent) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Asset Register Report</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: left; font-size: 12px; }
                th { background-color: #f2f2f2; }
                .header { text-align: center; margin-bottom: 20px; }
                .summary { margin: 20px 0; }
              </style>
            </head>
            <body>
              <div class="header">
                <h1>Asset Register Report</h1>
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

  // Calculate summary statistics
  const totalAssets = filteredData.length;
  const totalValue = filteredData.reduce((sum, item) => sum + item.currentValue, 0);
  const totalDepreciation = filteredData.reduce((sum, item) => sum + item.totalDepreciation, 0);
  const totalUtilization = filteredData.reduce((sum, item) => sum + item.utilizationDays, 0);
  const avgUtilization = totalAssets > 0 ? totalUtilization / totalAssets : 0;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Asset Register Report</h3>
          <p className="text-gray-500">Comprehensive asset utilization and depreciation report</p>
        </div>
        <button
          onClick={exportReport}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
        >
          <Download className="h-4 w-4" />
          <span>Export Report</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {statuses.map(status => (
                <option key={status} value={status}>
                  {status === 'All' ? 'All Statuses' : status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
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

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">Total Assets</p>
              <p className="text-2xl font-bold text-blue-700">{totalAssets}</p>
            </div>
            <Calendar className="h-8 w-8 text-blue-500" />
          </div>
        </div>
        
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">Total Value</p>
              <p className="text-2xl font-bold text-green-700">${totalValue.toLocaleString()}</p>
            </div>
            <DollarSign className="h-8 w-8 text-green-500" />
          </div>
        </div>
        
        <div className="bg-orange-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-orange-600">Total Depreciation</p>
              <p className="text-2xl font-bold text-orange-700">${totalDepreciation.toLocaleString()}</p>
            </div>
            <Wrench className="h-8 w-8 text-orange-500" />
          </div>
        </div>
        
        <div className="bg-purple-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600">Avg Utilization</p>
              <p className="text-2xl font-bold text-purple-700">{avgUtilization.toFixed(0)} days</p>
            </div>
            <MapPin className="h-8 w-8 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Register Table */}
      <div id="register-content" className="overflow-hidden border border-gray-200 rounded-lg">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Asset</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Purchase Info</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Current Value</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Depreciation</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Utilization</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Maintenance</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Movements</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredData.map((item) => (
                <tr key={item.assetId} className="hover:bg-gray-50">
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{item.assetName}</div>
                    <div className={`text-xs px-2 py-1 rounded-full inline-block mt-1 ${
                      item.status === 'operating' ? 'bg-green-100 text-green-800' :
                      item.status === 'maintenance' ? 'bg-orange-100 text-orange-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {item.status}
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                    {item.category}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div>{new Date(item.purchaseDate).toLocaleDateString()}</div>
                    <div className="text-gray-500">${item.purchaseCost.toLocaleString()}</div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                    ${item.currentValue.toLocaleString()}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-orange-600">
                    ${item.totalDepreciation.toLocaleString()}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="flex items-center">
                      <MapPin className="h-4 w-4 text-gray-400 mr-1" />
                      {item.currentLocation}
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="text-center">
                      <div className="font-medium">{item.utilizationDays}</div>
                      <div className="text-xs text-gray-500">days</div>
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="text-center">
                      <div className="font-medium">{item.maintenanceDays}</div>
                      <div className="text-xs text-gray-500">days</div>
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-center font-medium text-blue-600">
                    {item.totalMovements}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AssetRegisterReport;