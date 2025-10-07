import React, { useState } from 'react';
import { Calendar, Plus, Edit, Trash2, Filter, Download, User, Clock, DollarSign, Briefcase } from 'lucide-react';
import { Employee, EmployeeMovement } from '../../types';
import Modal from '../Common/Modal';
import EmployeeMovementForm from './EmployeeMovementForm';

interface EmployeeMovementLogProps {
  employees: Employee[];
  onUpdateEmployees: (employees: Employee[]) => void;
}

const EmployeeMovementLog: React.FC<EmployeeMovementLogProps> = ({ employees, onUpdateEmployees }) => {
  const [selectedEmployee, setSelectedEmployee] = useState<string>('All');
  const [selectedMovementType, setSelectedMovementType] = useState<string>('All');
  const [dateFrom, setDateFrom] = useState('2024-01-01');
  const [dateTo, setDateTo] = useState('2024-12-31');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEmployeeForMovement, setSelectedEmployeeForMovement] = useState<Employee | null>(null);
  const [movementType, setMovementType] = useState<'commencement' | 'leave'>('commencement');

  // Get all movements from all employees
  const allMovements = employees.flatMap(employee => 
    (employee.movementLog || []).map(movement => ({
      ...movement,
      employeeName: employee.name,
      employeePosition: employee.position,
      employeeNumber: employee.employeeNumber
    }))
  );

  // Filter movements
  const filteredMovements = allMovements.filter(movement => {
    const movementDate = new Date(movement.startDate);
    const fromDate = new Date(dateFrom);
    const toDate = new Date(dateTo);
    
    const dateMatch = movementDate >= fromDate && movementDate <= toDate;
    const employeeMatch = selectedEmployee === 'All' || movement.employeeId === selectedEmployee;
    const typeMatch = selectedMovementType === 'All' || movement.movementType === selectedMovementType;
    
    return dateMatch && employeeMatch && typeMatch;
  });

  const employeeOptions = [
    { value: 'All', label: 'All Employees' },
    ...employees.map(employee => ({ value: employee.id, label: `${employee.name} (${employee.employeeNumber})` }))
  ];

  const movementTypeOptions = [
    { value: 'All', label: 'All Types' },
    { value: 'commencement', label: 'Work Commencement' },
    { value: 'leave', label: 'Leave' }
  ];

  const handleCreateMovement = (movementData: Omit<EmployeeMovement, 'id'>) => {
    if (!selectedEmployeeForMovement) return;

    const newMovement: EmployeeMovement = {
      ...movementData,
      id: Date.now().toString()
    };

    // Update employee's leave balance if it's a leave movement
    let updatedEmployee = { ...selectedEmployeeForMovement };
    if (movementData.movementType === 'leave') {
      updatedEmployee.leaveBalance = updatedEmployee.leaveBalance - movementData.leaveDays;
    }

    // Add movement to employee's log
    updatedEmployee.movementLog = [...(updatedEmployee.movementLog || []), newMovement];

    // Update employees array
    const updatedEmployees = employees.map(emp => 
      emp.id === selectedEmployeeForMovement.id ? updatedEmployee : emp
    );

    onUpdateEmployees(updatedEmployees);
    setIsModalOpen(false);
    setSelectedEmployeeForMovement(null);
  };

  const handleDeleteMovement = (movementId: string, employeeId: string) => {
    if (confirm('Are you sure you want to delete this movement record?')) {
      const updatedEmployees = employees.map(employee => {
        if (employee.id === employeeId) {
          return {
            ...employee,
            movementLog: (employee.movementLog || []).filter(m => m.id !== movementId)
          };
        }
        return employee;
      });
      onUpdateEmployees(updatedEmployees);
    }
  };

  const openMovementModal = (employee: Employee, type: 'commencement' | 'leave') => {
    setSelectedEmployeeForMovement(employee);
    setMovementType(type);
    setIsModalOpen(true);
  };

  const exportMovementLog = () => {
    const printContent = document.getElementById('movement-log-content');
    if (printContent) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Employee Movement Log Report</title>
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
                <h1>Employee Movement Log Report</h1>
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
  const totalMovements = filteredMovements.length;
  const commencementMovements = filteredMovements.filter(m => m.movementType === 'commencement').length;
  const leaveMovements = filteredMovements.filter(m => m.movementType === 'leave').length;
  const totalLeaveDays = filteredMovements
    .filter(m => m.movementType === 'leave')
    .reduce((sum, m) => sum + m.leaveDays, 0);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Employee Movement Log</h3>
          <p className="text-gray-500">Track employee work commencement and leave records</p>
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
            <User className="h-8 w-8 text-blue-500" />
          </div>
        </div>
        
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">Work Commencements</p>
              <p className="text-2xl font-bold text-green-700">{commencementMovements}</p>
            </div>
            <Briefcase className="h-8 w-8 text-green-500" />
          </div>
        </div>
        
        <div className="bg-orange-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-orange-600">Leave Requests</p>
              <p className="text-2xl font-bold text-orange-700">{leaveMovements}</p>
            </div>
            <Clock className="h-8 w-8 text-orange-500" />
          </div>
        </div>
        
        <div className="bg-purple-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600">Total Leave Days</p>
              <p className="text-2xl font-bold text-purple-700">{totalLeaveDays}</p>
            </div>
            <Calendar className="h-8 w-8 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Employee</label>
            <select
              value={selectedEmployee}
              onChange={(e) => setSelectedEmployee(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {employeeOptions.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Movement Type</label>
            <select
              value={selectedMovementType}
              onChange={(e) => setSelectedMovementType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {movementTypeOptions.map(option => (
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
          {employees.map(employee => (
            <div key={employee.id} className="flex space-x-2">
              <button
                onClick={() => openMovementModal(employee, 'commencement')}
                className="flex-1 px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm flex items-center justify-center space-x-1"
              >
                <Briefcase className="h-3 w-3" />
                <span>{employee.name} - Start Work</span>
              </button>
              <button
                onClick={() => openMovementModal(employee, 'leave')}
                className="flex-1 px-3 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-sm flex items-center justify-center space-x-1"
              >
                <Clock className="h-3 w-3" />
                <span>{employee.name} - Leave</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Movement Log Table */}
      <div id="movement-log-content" className="overflow-hidden border border-gray-200 rounded-lg">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Movement Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date(s)</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Project/Details</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Leave Info</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Value</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredMovements.map((movement) => (
                <tr key={movement.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{movement.employeeName}</div>
                    <div className="text-sm text-gray-500">{movement.employeeNumber}</div>
                    <div className="text-sm text-gray-500">{movement.employeePosition}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      movement.movementType === 'commencement' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-orange-100 text-orange-800'
                    }`}>
                      {movement.movementType === 'commencement' ? 'Work Start' : 'Leave'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 text-gray-400 mr-1" />
                      <div>
                        <div>{new Date(movement.startDate).toLocaleDateString()}</div>
                        {movement.endDate && (
                          <div className="text-gray-500">to {new Date(movement.endDate).toLocaleDateString()}</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {movement.movementType === 'commencement' ? (
                      <div>
                        <div className="font-medium">{movement.projectName}</div>
                        <div className="text-gray-500">Work Assignment</div>
                      </div>
                    ) : (
                      <div>
                        <div className="font-medium">{movement.leaveType}</div>
                        <div className="text-gray-500">{movement.notes}</div>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {movement.movementType === 'leave' ? (
                      <div>
                        <div className="font-medium">{movement.leaveDays} days</div>
                        <div className="text-gray-500">{movement.leaveType}</div>
                      </div>
                    ) : (
                      <div className="text-gray-500">-</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {movement.movementType === 'leave' && movement.leaveValue ? (
                      <div className="text-orange-600">${movement.leaveValue.toFixed(2)}</div>
                    ) : (
                      <div className="text-gray-500">-</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => handleDeleteMovement(movement.id, movement.employeeId)}
                        className="text-red-600 hover:text-red-900"
                        title="Delete Movement"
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

      {/* Movement Form Modal */}
      {selectedEmployeeForMovement && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedEmployeeForMovement(null);
          }}
          title={`${movementType === 'commencement' ? 'Record Work Commencement' : 'Record Leave Request'} - ${selectedEmployeeForMovement.name}`}
          size="lg"
        >
          <EmployeeMovementForm
            employee={selectedEmployeeForMovement}
            movementType={movementType}
            onSubmit={handleCreateMovement}
            onCancel={() => {
              setIsModalOpen(false);
              setSelectedEmployeeForMovement(null);
            }}
          />
        </Modal>
      )}
    </div>
  );
};

export default EmployeeMovementLog;