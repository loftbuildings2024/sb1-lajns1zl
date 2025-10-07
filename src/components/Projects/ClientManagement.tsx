import React, { useState } from 'react';
import { Plus, Edit, Trash2, User, FileText, Calendar } from 'lucide-react';
import { Client } from '../../types';
import { mockClients } from '../../data/mockData';
import Modal from '../Common/Modal';
import ClientForm from './ClientForm';
import AccountStatement from '../Common/AccountStatement';

const ClientManagement: React.FC = () => {
  const [clients, setClients] = useState<Client[]>(mockClients);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [viewingStatement, setViewingStatement] = useState<Client | null>(null);

  const handleCreateClient = (clientData: Omit<Client, 'id' | 'clientNumber' | 'accountId' | 'projects'>) => {
    const clientNumber = `CL-${String(clients.length + 1).padStart(3, '0')}`;
    const newClient: Client = {
      ...clientData,
      id: (clients.length + 1).toString(),
      clientNumber,
      accountId: `acc-client-${clientNumber.toLowerCase()}`,
      projects: []
    };
    setClients([...clients, newClient]);
    setIsModalOpen(false);
  };

  const handleUpdateClient = (clientData: Omit<Client, 'id' | 'clientNumber' | 'accountId' | 'projects'>) => {
    if (editingClient) {
      const updatedClients = clients.map(c => 
        c.id === editingClient.id 
          ? { ...clientData, id: editingClient.id, clientNumber: editingClient.clientNumber, accountId: editingClient.accountId, projects: editingClient.projects }
          : c
      );
      setClients(updatedClients);
      setEditingClient(null);
      setIsModalOpen(false);
    }
  };

  const handleDeleteClient = (clientId: string) => {
    if (confirm('Are you sure you want to delete this client?')) {
      setClients(clients.filter(c => c.id !== clientId));
    }
  };

  const openEditModal = (client: Client) => {
    setEditingClient(client);
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingClient(null);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Client Management</h3>
          <p className="text-gray-500">Manage clients and their account information</p>
        </div>
        <button 
          onClick={openCreateModal}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Add Client</span>
        </button>
      </div>

      {/* Clients Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {clients.map((client) => (
          <div key={client.id} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="bg-blue-100 p-2 rounded-lg">
                  <User className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">{client.name}</h4>
                  <p className="text-sm text-gray-500">{client.clientNumber}</p>
                </div>
              </div>
              <div className="flex space-x-1">
                <button
                  onClick={() => setViewingStatement(client)}
                  className="p-1 hover:bg-gray-100 rounded"
                  title="View Statement"
                >
                  <FileText className="h-4 w-4 text-gray-600" />
                </button>
                <button
                  onClick={() => openEditModal(client)}
                  className="p-1 hover:bg-gray-100 rounded"
                  title="Edit"
                >
                  <Edit className="h-4 w-4 text-blue-600" />
                </button>
                <button
                  onClick={() => handleDeleteClient(client.id)}
                  className="p-1 hover:bg-gray-100 rounded"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4 text-red-600" />
                </button>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              {client.email && (
                <div className="flex items-center text-gray-600">
                  <span className="font-medium w-16">Email:</span>
                  <span>{client.email}</span>
                </div>
              )}
              {client.phone && (
                <div className="flex items-center text-gray-600">
                  <span className="font-medium w-16">Phone:</span>
                  <span>{client.phone}</span>
                </div>
              )}
              {client.address && (
                <div className="flex items-center text-gray-600">
                  <span className="font-medium w-16">Address:</span>
                  <span className="truncate">{client.address}</span>
                </div>
              )}
              <div className="flex items-center text-gray-600">
                <span className="font-medium w-16">Projects:</span>
                <span>{client.projects.length}</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="text-xs text-gray-500">
                Account ID: {client.accountId}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Client Form Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingClient(null);
        }}
        title={editingClient ? 'Edit Client' : 'Add New Client'}
        size="lg"
      >
        <ClientForm
          client={editingClient || undefined}
          onSubmit={editingClient ? handleUpdateClient : handleCreateClient}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingClient(null);
          }}
        />
      </Modal>

      {/* Account Statement Modal */}
      {viewingStatement && (
        <Modal
          isOpen={!!viewingStatement}
          onClose={() => setViewingStatement(null)}
          title={`Account Statement - ${viewingStatement.name}`}
          size="xl"
        >
          <AccountStatement
            accountId={viewingStatement.accountId}
            accountName={viewingStatement.name}
            accountNumber={viewingStatement.clientNumber}
            entityType="client"
            onClose={() => setViewingStatement(null)}
          />
        </Modal>
      )}
    </div>
  );
};

export default ClientManagement;