import React, { useState } from 'react';
import { Employee, PayrollEntry, PayrollEmployee } from '../../types';
import { Plus, Trash2, Calculator, DollarSign, Save } from 'lucide-react';
import FormField from '../Common/FormField';

interface PayrollFormProps {
  employees: Employee[];
  payroll?: PayrollEntry;
  onSubmit: (payroll: Omit<PayrollEntry, 'id'>) => void;
  onCancel: () => void;
}

const PayrollForm: React.FC<PayrollFormProps> = ({ employees, payroll, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    payrollNumber: payroll?.payrollNumber || `PAY-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`,
    month: payroll?.month || new Date().toLocaleString('default', { month: 'long' }),
    year: payroll?.year || new Date().getFullYear(),
    status: payroll?.status || 'draft'
  });

  const [payrollEmployees, setPayrollEmployees] = useState<PayrollEmployee[]>(
    payroll?.employees || employees.map(emp => ({
      employeeId: emp.id,
      employeeName: emp.name,
      position: emp.position,
      baseSalary: emp.monthlySalary,
      bonuses: 0,
      deductions: 0,
      advances: 0,
      totalDue: emp.monthlySalary,
      paymentMethod: 'bank',
      paid: false
    }))
  );

  const monthOptions = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ].map(month => ({ value: month, label: month }));

  const statusOptions = [
    { value: 'draft', label: 'Draft' },
    { value: 'approved', label: 'Approved' },
    { value: 'paid', label: 'Paid' }
  ];

  const paymentMethodOptions = [
    { value: 'bank', label: 'Bank Transfer' },
    { value: 'cash', label: 'Cash' },
    { value: 'check', label: 'Check' }
  ];

  const updatePayrollEmployee = (index: number, field: keyof PayrollEmployee, value: any) => {
    const updatedEmployees = [...payrollEmployees];
    updatedEmployees[index] = { ...updatedEmployees[index], [field]: value };
    
    // Recalculate total due when financial fields change
    if (['baseSalary', 'bonuses', 'deductions', 'advances'].includes(field)) {
      const emp = updatedEmployees[index];
      emp.totalDue = emp.baseSalary + emp.bonuses - emp.deductions - emp.advances;
    }
    
    setPayrollEmployees(updatedEmployees);
  };

  const addEmployee = () => {
    const availableEmployees = employees.filter(emp => 
      !payrollEmployees.some(pe => pe.employeeId === emp.id)
    );
    
    if (availableEmployees.length > 0) {
      const emp = availableEmployees[0];
      const newPayrollEmployee: PayrollEmployee = {
        employeeId: emp.id,
        employeeName: emp.name,
        position: emp.position,
        baseSalary: emp.monthlySalary,
        bonuses: 0,
        deductions: 0,
        advances: 0,
        totalDue: emp.monthlySalary,
        paymentMethod: 'bank',
        paid: false
      };
      setPayrollEmployees([...payrollEmployees, newPayrollEmployee]);
    }
  };

  const removeEmployee = (index: number) => {
    setPayrollEmployees(payrollEmployees.filter((_, i) => i !== index));
  };

  const calculateTotalPayroll = () => {
    return payrollEmployees.reduce((sum, emp) => sum + emp.totalDue, 0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    onSubmit({
      ...formData,
      employees: payrollEmployees,
      totalAmount: calculateTotalPayroll(),
      createdDate: new Date().toISOString().split('T')[0]
    });
  };

  const markAllAsPaid = () => {
    setPayrollEmployees(payrollEmployees.map(emp => ({ ...emp, paid: true })));
  };

  const availableEmployees = employees.filter(emp => 
    !payrollEmployees.some(pe => pe.employeeId === emp.id)
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Payroll Header */}
      <div className="bg-blue-50 p-4 rounded-lg">
        <h4 className="font-medium text-blue-900 mb-3">Payroll Information</h4>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <FormField
            label="Payroll Number"
            value={formData.payrollNumber}
            onChange={(value) => setFormData({ ...formData, payrollNumber: value as string })}
            required
          />
          <FormField
            label="Month"
            type="select"
            value={formData.month}
            onChange={(value) => setFormData({ ...formData, month: value as string })}
            options={monthOptions}
            required
          />
          <FormField
            label="Year"
            type="number"
            value={formData.year}
            onChange={(value) => setFormData({ ...formData, year: value as number })}
            required
          />
          <FormField
            label="Status"
            type="select"
            value={formData.status}
            onChange={(value) => setFormData({ ...formData, status: value as PayrollEntry['status'] })}
            options={statusOptions}
            required
          />
        </div>
      </div>

      {/* Employee List */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h4 className="font-medium text-gray-900">Employee Payroll Details</h4>
          <div className="flex space-x-2">
            <button
              type="button"
              onClick={markAllAsPaid}
              className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm flex items-center space-x-1"
            >
              <Save className="h-3 w-3" />
              <span>Mark All Paid</span>
            </button>
            {availableEmployees.length > 0 && (
              <button
                type="button"
                onClick={addEmployee}
                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg text-sm flex items-center space-x-1"
              >
                <Plus className="h-3 w-3" />
                <span>Add Employee</span>
              </button>
            )}
          </div>
        </div>

        {payrollEmployees.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No employees added to payroll yet.
          </div>
        ) : (
          <div className="space-y-3">
            {payrollEmployees.map((employee, index) => (
              <div key={employee.employeeId} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h5 className="font-medium text-gray-900">{employee.employeeName}</h5>
                    <p className="text-sm text-gray-500">{employee.position}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={employee.paid}
                        onChange={(e) => updatePayrollEmployee(index, 'paid', e.target.checked)}
                        className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                      />
                      <span className="text-sm text-gray-700">Paid</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => removeEmployee(index)}
                      className="p-1 text-red-600 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Base Salary</label>
                    <input
                      type="number"
                      value={employee.baseSalary}
                      onChange={(e) => updatePayrollEmployee(index, 'baseSalary', Number(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Bonuses</label>
                    <input
                      type="number"
                      value={employee.bonuses}
                      onChange={(e) => updatePayrollEmployee(index, 'bonuses', Number(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Deductions</label>
                    <input
                      type="number"
                      value={employee.deductions}
                      onChange={(e) => updatePayrollEmployee(index, 'deductions', Number(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Advances</label>
                    <input
                      type="number"
                      value={employee.advances}
                      onChange={(e) => updatePayrollEmployee(index, 'advances', Number(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
                    <select
                      value={employee.paymentMethod}
                      onChange={(e) => updatePayrollEmployee(index, 'paymentMethod', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {paymentMethodOptions.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Total Due</label>
                    <div className="px-3 py-2 bg-green-100 border border-green-300 rounded-lg text-green-900 font-bold">
                      ${employee.totalDue.toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Payroll Summary */}
        {payrollEmployees.length > 0 && (
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <Calculator className="h-5 w-5 text-purple-600" />
                <span className="font-medium text-purple-900">Payroll Summary</span>
              </div>
              <div className="text-right">
                <div className="text-sm text-purple-700">Total Employees: {payrollEmployees.length}</div>
                <div className="text-sm text-purple-700">Paid: {payrollEmployees.filter(e => e.paid).length}</div>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-purple-700 font-medium">Total Base Salaries:</span>
                <div className="font-bold text-purple-900">
                  ${payrollEmployees.reduce((sum, emp) => sum + emp.baseSalary, 0).toLocaleString()}
                </div>
              </div>
              <div>
                <span className="text-purple-700 font-medium">Total Bonuses:</span>
                <div className="font-bold text-green-900">
                  ${payrollEmployees.reduce((sum, emp) => sum + emp.bonuses, 0).toLocaleString()}
                </div>
              </div>
              <div>
                <span className="text-purple-700 font-medium">Total Deductions:</span>
                <div className="font-bold text-red-900">
                  ${payrollEmployees.reduce((sum, emp) => sum + emp.deductions + emp.advances, 0).toLocaleString()}
                </div>
              </div>
              <div>
                <span className="text-purple-700 font-medium">Net Payroll:</span>
                <div className="font-bold text-purple-900 text-lg">
                  ${calculateTotalPayroll().toLocaleString()}
                </div>
              </div>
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
          {payroll ? 'Update Payroll' : 'Create Payroll'}
        </button>
      </div>
    </form>
  );
};

export default PayrollForm;