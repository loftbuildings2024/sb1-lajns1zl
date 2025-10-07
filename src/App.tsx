import React, { useState } from 'react';
import Sidebar from './components/Layout/Sidebar';
import Header from './components/Layout/Header';
import Dashboard from './components/Dashboard/Dashboard';
import ProjectList from './components/Projects/ProjectList';
import MaterialList from './components/Materials/MaterialList';
import ContractorList from './components/Contractors/ContractorList';
import EmployeeList from './components/Employees/EmployeeList';
import AssetList from './components/Assets/AssetList';
import ContractList from './components/Contracts/ContractList';
import FinancialList from './components/Financials/FinancialList';
import Reports from './components/Reports/Reports';
import UserManagement from './components/Users/UserManagement';
import ProjectCashFlow from './components/Projects/ProjectCashFlow';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'Dashboard';
      case 'projects':
        return 'Projects';
      case 'materials':
        return 'Materials';
      case 'contractors':
        return 'Contractors';
      case 'employees':
        return 'Employees';
      case 'assets':
        return 'Assets';
      case 'contracts':
        return 'Contracts';
      case 'financials':
        return 'Financials';
      case 'reports':
        return 'Reports';
      case 'users':
        return 'User Management';
      default:
        return 'Dashboard';
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard onNavigate={setActiveTab} />;
      case 'projects':
        return <ProjectList />;
      case 'materials':
        return <MaterialList />;
      case 'contractors':
        return <ContractorList />;
      case 'employees':
        return <EmployeeList />;
      case 'assets':
        return <AssetList />;
      case 'contracts':
        return <ContractList />;
      case 'financials':
        return <FinancialList />;
      case 'reports':
        return <Reports />;
      case 'users':
        return <UserManagement />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="flex-1 flex flex-col">
        <Header title={getPageTitle()} onNavigate={setActiveTab} />
        <main className="flex-1 overflow-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

export default App;