import React, { useState } from 'react';
import { Calendar, Plus, Edit, Trash2, Download, DollarSign, Users, CheckCircle, Clock } from 'lucide-react';
import { Employee, PayrollEntry } from '../../types';
import { mockPayrollEntries } from '../../data/mockData';
import Modal from '../Common/Modal';
import PayrollForm from './PayrollForm';

interface PayrollLogProps {
  employees: Employee[];
}

const PayrollLog: React.FC<PayrollLogProps> = ({ employees }) => {
  const [payrolls, setPayrolls] = useState<PayrollEntry[]>(mockPayrollEntries);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedYear, setSelectedYear] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPayroll, setEditingPayroll] = useState<PayrollEntry | null>(null);

  const statuses = ['All', 'draft', 'approved', 'paid'];
  const years = ['All', ...new Set(payrolls.map(p => p.year.toString()))];

  const getPayrollStatusColor = (status: PayrollEntry['status']) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'approved': return 'bg-blue-100 text-blue-800';
      case 'paid': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredPayrolls = payrolls.filter(payroll => {
    const matchesSearch = payroll.payrollNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         payroll.month.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'All' || payroll.status === selectedStatus;
    const matchesYear = selectedYear === 'All' || payroll.year.toString() === selectedYear;
    return matchesSearch && matchesStatus && matchesYear;
  });

  const handleCreatePayroll = (payrollData: Omit<PayrollEntry, 'id'>) => {
    const newPayroll: PayrollEntry = {
      ...payrollData,
      id: (payrolls.length + 1).toString()
    };
    setPayrolls([...payrolls, newPayroll]);
    setIsModalOpen(false);
  };

  const handleUpdatePayroll = (payrollData: Omit<PayrollEntry, 'id'>) => {
    if (editingPayroll) {
      const updatedPayrolls = payrolls.map(p => 
        p.id === editingPayroll.id ? { ...payrollData, id: editingPayroll.id } : p
      );
      setPayrolls(updatedPayrolls);
      setEditingPayroll(null);
      setIsModalOpen(false);
    }
  };

  const handleDeletePayroll = (payrollId: string) => {
    if (confirm('Are you sure you want to delete this payroll?')) {
      setPayrolls(payrolls.filter(p => p.id !== payrollId));
    }
  };

  const openEditModal = (payroll: PayrollEntry) => {
    setEditingPayroll(payroll);
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingPayroll(null);
    setIsModalOpen(true);
  };

  const exportPayroll = (payroll: PayrollEntry) => {
    const printContent = `
      <html>
        <head>
          <title>Payroll Report - ${payroll.payrollNumber}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
            .header { text-align: center; margin-bottom: 20px; }
            .summary { margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Payroll Report</h1>
            <h2>${payroll.payrollNumber} - ${payroll.month} ${payroll.year}</h2>
          </div>
          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Position</th>
                <th>Base Salary</th>
                <th>Bonuses</th>
                <th>Deductions</th>
                <th>Advances</th>
                <th>Total Due</th>
                <th>Payment Method</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${payroll.employees.map(emp => `
                <tr>
                  <td>${emp.employeeName}</td>
                  <td>${emp.position}</td>
                  <td>$${emp.baseSalary.toLocaleString()}</td>
                  <td>$${emp.bonuses.toLocaleString()}</td>
                  <td>$${emp.deductions.toLocaleString()}</td>
                  <td>$${emp.advances.toLocaleString()}</td>
                  <td>$${emp.totalDue.toLocaleString()}</td>
                  <td>${emp.paymentMethod}</td>
                  <td>${emp.paid ? 'Paid' : 'Pending'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="summary">
            <h3>Summary</h3>
            <p><strong>Total Employees:</strong> ${payroll.employees.length}</p>
            <p><strong>Total Amount:</strong> $${payroll.totalAmount.toLocaleString()}</p>
            <p><strong>Status:</strong> ${payroll.status}</p>
          </div>
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const totalPayrolls = payrolls.length;
  const totalAmount = payrolls.reduce((sum, p) => sum + p.totalAmount, 0);
  const paidPayrolls = payrolls.filter(p => p.status === 'paid').length;
  const pendingPayrolls = payrolls.filter(p => p.status !== 'paid').length;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Payroll Log</h3>
          <p className="text-gray-500">Manage monthly payroll records and employee payments</p>
        </div>
        <button 
          onClick={openCreateModal}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>New Payroll</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">Total Payrolls</p>
              <p className="text-2xl font-bold text-blue-700">{totalPayrolls}</p>
            </div>
            <Calendar className="h-8 w-8 text-blue-500" />
          </div>
        </div>
        
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">Total Amount</p>
              <p className="text-2xl font-bold text-green-700">${totalAmount.toLocaleString()}</p>
            </div>
            <DollarSign className="h-8 w-8 text-green-500" />
          </div>
        </div>
        
        <div className="bg-purple-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600">Paid</p>
              <p className="text-2xl font-bold text-purple-700">{paidPayrolls}</p>
            </div>
            <CheckCircle className="h-8 w-8 text-purple-500" />
          </div>
        </div>
        
        <div className="bg-orange-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-orange-600">Pending</p>
              <p className="text-2xl font-bold text-orange-700">{pendingPayrolls}</p>
            </div>
            <Clock className="h-8 w-8 text-orange-500" />
          </div>
        </div>
      </div>

      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Search payrolls..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {years.map(year => (
              <option key={year} value={year}>
                {year === 'All' ? 'All Years' : year}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-hidden border border-gray-200 rounded-lg">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payroll</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Period</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employees</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPayrolls.map((payroll) => (
                <tr key={payroll.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{payroll.payrollNumber}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 text-gray-400 mr-1" />
                      {payroll.month} {payroll.year}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Users className="h-4 w-4 text-gray-400 mr-1" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">{payroll.employees.length} employees</div>
                        <div className="text-sm text-gray-500">
                          {payroll.employees.filter(e => e.paid).length} paid
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                    ${payroll.totalAmount.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPayrollStatusColor(payroll.status)}`}>
                      {payroll.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(payroll.createdDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          exportPayroll(payroll);
                        }}
                        className="text-green-600 hover:text-green-900"
                        title="Export"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditModal(payroll);
                        }}
                        className="text-blue-600 hover:text-blue-900"
                        title="Edit"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeletePayroll(payroll.id);
                        }}
                        className="text-red-600 hover:text-red-900"
                        title="Delete"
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

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingPayroll(null);
        }}
        title={editingPayroll ? 'Edit Payroll' : 'Create New Payroll'}
        size="xl"
      >
        <PayrollForm
          employees={employees}
          payroll={editingPayroll || undefined}
          onSubmit={editingPayroll ? handleUpdatePayroll : handleCreatePayroll}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingPayroll(null);
          }}
        />
      </Modal>
    </div>
  );
};

export default PayrollLog;