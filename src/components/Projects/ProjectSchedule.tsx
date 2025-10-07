import React, { useState } from 'react';
import { Calendar, Clock, DollarSign, Plus, CreditCard as Edit, Trash2, CheckCircle, AlertCircle, User, Package } from 'lucide-react';
import { Project, ProjectPhase, ProjectTask } from '../../types';
import Modal from '../Common/Modal';
import PhaseForm from './PhaseForm';
import TaskForm from './TaskForm';

interface ProjectScheduleProps {
  project: Project | null;
  onUpdateProject: (project: Project) => void;
}

const ProjectSchedule: React.FC<ProjectScheduleProps> = ({ project, onUpdateProject }) => {
  // Handle null project case
  if (!project) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Project Selected</h3>
          <p className="text-gray-500">Please select a project to view its schedule and phases.</p>
        </div>
      </div>
    );
  }

  const [isPhaseModalOpen, setIsPhaseModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingPhase, setEditingPhase] = useState<ProjectPhase | null>(null);
  const [editingTask, setEditingTask] = useState<ProjectTask | null>(null);
  const [selectedPhase, setSelectedPhase] = useState<ProjectPhase | null>(null);
  const [expandedPhases, setExpandedPhases] = useState<Set<string>>(new Set());

  const phases = project.phases || [];
  const sortedPhases = phases.sort((a, b) => a.order - b.order);

  const togglePhaseExpansion = (phaseId: string) => {
    const newExpanded = new Set(expandedPhases);
    if (newExpanded.has(phaseId)) {
      newExpanded.delete(phaseId);
    } else {
      newExpanded.add(phaseId);
    }
    setExpandedPhases(newExpanded);
  };

  const handleCreatePhase = (phaseData: Omit<ProjectPhase, 'id' | 'projectId' | 'tasks'>) => {
    const newPhase: ProjectPhase = {
      ...phaseData,
      id: `phase-${Date.now()}`,
      projectId: project.id,
      tasks: []
    };

    const updatedProject: Project = {
      ...project,
      phases: [...phases, newPhase]
    };

    onUpdateProject(updatedProject);
    setIsPhaseModalOpen(false);
  };

  const handleUpdatePhase = (phaseData: Omit<ProjectPhase, 'id' | 'projectId' | 'tasks'>) => {
    if (!editingPhase) return;

    const updatedPhases = phases.map(phase =>
      phase.id === editingPhase.id
        ? { ...phaseData, id: editingPhase.id, projectId: project.id, tasks: editingPhase.tasks }
        : phase
    );

    const updatedProject: Project = {
      ...project,
      phases: updatedPhases
    };

    onUpdateProject(updatedProject);
    setEditingPhase(null);
    setIsPhaseModalOpen(false);
  };

  const handleDeletePhase = (phaseId: string) => {
    if (confirm('Are you sure you want to delete this phase and all its tasks?')) {
      const updatedPhases = phases.filter(phase => phase.id !== phaseId);
      const updatedProject: Project = {
        ...project,
        phases: updatedPhases
      };
      onUpdateProject(updatedProject);
    }
  };

  const handleCreateTask = (taskData: Omit<ProjectTask, 'id' | 'phaseId' | 'materials'>) => {
    if (!selectedPhase) return;

    const newTask: ProjectTask = {
      ...taskData,
      id: `task-${Date.now()}`,
      phaseId: selectedPhase.id,
      materials: []
    };

    const updatedPhases = phases.map(phase =>
      phase.id === selectedPhase.id
        ? { ...phase, tasks: [...phase.tasks, newTask] }
        : phase
    );

    const updatedProject: Project = {
      ...project,
      phases: updatedPhases
    };

    onUpdateProject(updatedProject);
    setIsTaskModalOpen(false);
    setSelectedPhase(null);
  };

  const handleUpdateTask = (taskData: Omit<ProjectTask, 'id' | 'phaseId' | 'materials'>) => {
    if (!editingTask || !selectedPhase) return;

    const updatedPhases = phases.map(phase =>
      phase.id === selectedPhase.id
        ? {
            ...phase,
            tasks: phase.tasks.map(task =>
              task.id === editingTask.id
                ? { ...taskData, id: editingTask.id, phaseId: selectedPhase.id, materials: editingTask.materials }
                : task
            )
          }
        : phase
    );

    const updatedProject: Project = {
      ...project,
      phases: updatedPhases
    };

    onUpdateProject(updatedProject);
    setEditingTask(null);
    setIsTaskModalOpen(false);
    setSelectedPhase(null);
  };

  const handleDeleteTask = (phaseId: string, taskId: string) => {
    if (confirm('Are you sure you want to delete this task?')) {
      const updatedPhases = phases.map(phase =>
        phase.id === phaseId
          ? { ...phase, tasks: phase.tasks.filter(task => task.id !== taskId) }
          : phase
      );

      const updatedProject: Project = {
        ...project,
        phases: updatedPhases
      };

      onUpdateProject(updatedProject);
    }
  };

  const openPhaseModal = (phase?: ProjectPhase) => {
    setEditingPhase(phase || null);
    setIsPhaseModalOpen(true);
  };

  const openTaskModal = (phase: ProjectPhase, task?: ProjectTask) => {
    setSelectedPhase(phase);
    setEditingTask(task || null);
    setIsTaskModalOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'delayed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'in-progress': return <Clock className="h-4 w-4" />;
      case 'delayed': return <AlertCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const calculateProjectTotals = () => {
    const totalEstimatedCost = phases.reduce((sum, phase) => sum + phase.estimatedCost, 0);
    const totalActualCost = phases.reduce((sum, phase) => sum + phase.actualCost, 0);
    const totalEstimatedDuration = phases.reduce((sum, phase) => sum + phase.estimatedDuration, 0);
    const totalActualDuration = phases.reduce((sum, phase) => sum + (phase.actualDuration || 0), 0);
    const overallProgress = phases.length > 0 
      ? phases.reduce((sum, phase) => sum + phase.progress, 0) / phases.length 
      : 0;

    return {
      totalEstimatedCost,
      totalActualCost,
      totalEstimatedDuration,
      totalActualDuration,
      overallProgress
    };
  };

  const totals = calculateProjectTotals();

  return (
    <div className="space-y-6">
      {/* Project Overview */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{project.name}</h2>
            <p className="text-gray-600 mt-1">{project.description}</p>
            <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
              <span>Client: {project.clientName}</span>
              <span>•</span>
              <span>Status: {project.status}</span>
            </div>
          </div>
          <button
            onClick={() => openPhaseModal()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Add Phase</span>
          </button>
        </div>

        {/* Project Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600">Overall Progress</p>
                <p className="text-2xl font-bold text-blue-700">{totals.overallProgress.toFixed(1)}%</p>
              </div>
              <CheckCircle className="h-8 w-8 text-blue-500" />
            </div>
          </div>
          
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600">Est. Cost</p>
                <p className="text-2xl font-bold text-green-700">${totals.totalEstimatedCost.toLocaleString()}</p>
              </div>
              <DollarSign className="h-8 w-8 text-green-500" />
            </div>
          </div>
          
          <div className="bg-orange-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-600">Actual Cost</p>
                <p className="text-2xl font-bold text-orange-700">${totals.totalActualCost.toLocaleString()}</p>
              </div>
              <DollarSign className="h-8 w-8 text-orange-500" />
            </div>
          </div>
          
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-600">Est. Duration</p>
                <p className="text-2xl font-bold text-purple-700">{totals.totalEstimatedDuration} days</p>
              </div>
              <Clock className="h-8 w-8 text-purple-500" />
            </div>
          </div>
          
          <div className="bg-red-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-red-600">Actual Duration</p>
                <p className="text-2xl font-bold text-red-700">{totals.totalActualDuration} days</p>
              </div>
              <Clock className="h-8 w-8 text-red-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Project Timeline */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Schedule</h3>
        
        {sortedPhases.length === 0 ? (
          <div className="text-center py-8">
            <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h4 className="text-lg font-medium text-gray-900 mb-2">No Phases Created</h4>
            <p className="text-gray-500 mb-4">Start by creating phases to organize your project timeline</p>
            <button
              onClick={() => openPhaseModal()}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Create First Phase
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedPhases.map((phase, index) => (
              <div key={phase.id} className="border border-gray-200 rounded-lg">
                {/* Phase Header */}
                <div 
                  className="p-4 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => togglePhaseExpansion(phase.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <span className="bg-blue-600 text-white text-sm font-bold px-2 py-1 rounded">
                          {index + 1}
                        </span>
                        <h4 className="font-semibold text-gray-900">{phase.name}</h4>
                      </div>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(phase.status)}`}>
                        {getStatusIcon(phase.status)}
                        <span className="ml-1">{phase.status}</span>
                      </span>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <div className="text-sm text-gray-600">
                        <span className="font-medium">{phase.progress}%</span> complete
                      </div>
                      <div className="text-sm text-gray-600">
                        ${phase.estimatedCost.toLocaleString()} est.
                      </div>
                      <div className="text-sm text-gray-600">
                        {phase.estimatedDuration} days
                      </div>
                      <div className="flex space-x-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openTaskModal(phase);
                          }}
                          className="p-1 hover:bg-gray-200 rounded"
                          title="Add Task"
                        >
                          <Plus className="h-4 w-4 text-green-600" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openPhaseModal(phase);
                          }}
                          className="p-1 hover:bg-gray-200 rounded"
                          title="Edit Phase"
                        >
                          <Edit className="h-4 w-4 text-blue-600" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeletePhase(phase.id);
                          }}
                          className="p-1 hover:bg-gray-200 rounded"
                          title="Delete Phase"
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-2">
                    <p className="text-sm text-gray-600">{phase.description}</p>
                    <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                      <span>Start: {new Date(phase.estimatedStartDate).toLocaleDateString()}</span>
                      <span>End: {new Date(phase.estimatedEndDate).toLocaleDateString()}</span>
                      {phase.actualStartDate && (
                        <span>Actual Start: {new Date(phase.actualStartDate).toLocaleDateString()}</span>
                      )}
                      {phase.actualEndDate && (
                        <span>Actual End: {new Date(phase.actualEndDate).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-3">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-300 ${
                          phase.progress === 100 ? 'bg-green-500' : 
                          phase.progress > 0 ? 'bg-blue-500' : 'bg-gray-300'
                        }`}
                        style={{ width: `${phase.progress}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                {/* Phase Tasks */}
                {expandedPhases.has(phase.id) && (
                  <div className="p-4 border-t border-gray-200">
                    {phase.tasks.length === 0 ? (
                      <div className="text-center py-4">
                        <p className="text-gray-500 mb-2">No tasks in this phase</p>
                        <button
                          onClick={() => openTaskModal(phase)}
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                          Add First Task
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {phase.tasks.map((task) => (
                          <div key={task.id} className="bg-gray-50 p-3 rounded-lg">
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <div className="flex items-center space-x-3">
                                  <h5 className="font-medium text-gray-900">{task.name}</h5>
                                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                                    {task.status}
                                  </span>
                                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                                    task.priority === 'critical' ? 'bg-red-100 text-red-800' :
                                    task.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                                    task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                    'bg-gray-100 text-gray-800'
                                  }`}>
                                    {task.priority}
                                  </span>
                                </div>
                                <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                                <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                                  {task.assignedToName && (
                                    <div className="flex items-center">
                                      <User className="h-3 w-3 mr-1" />
                                      {task.assignedToName}
                                    </div>
                                  )}
                                  <span>Est: {task.estimatedHours}h</span>
                                  <span>Cost: ${task.estimatedCost.toLocaleString()}</span>
                                  <span>Type: {task.category}</span>
                                  {task.actualHours && <span>Actual: {task.actualHours}h</span>}
                                  {task.materials.length > 0 && (
                                    <div className="flex items-center">
                                      <Package className="h-3 w-3 mr-1" />
                                      {task.materials.length} materials
                                    </div>
                                  )}
                                </div>
                                
                                {/* Task Progress Bar */}
                                <div className="mt-2">
                                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                                    <span>Progress</span>
                                    <span>{task.progress}%</span>
                                  </div>
                                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                                    <div 
                                      className={`h-1.5 rounded-full transition-all duration-300 ${
                                        task.progress === 100 ? 'bg-green-500' : 
                                        task.progress > 0 ? 'bg-blue-500' : 'bg-gray-300'
                                      }`}
                                      style={{ width: `${task.progress}%` }}
                                    ></div>
                                  </div>
                                </div>
                              </div>
                              
                              <div className="flex space-x-1 ml-4">
                                <button
                                  onClick={() => openTaskModal(phase, task)}
                                  className="p-1 hover:bg-gray-200 rounded"
                                  title="Edit Task"
                                >
                                  <Edit className="h-3 w-3 text-blue-600" />
                                </button>
                                <button
                                  onClick={() => handleDeleteTask(phase.id, task.id)}
                                  className="p-1 hover:bg-gray-200 rounded"
                                  title="Delete Task"
                                >
                                  <Trash2 className="h-3 w-3 text-red-600" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Phase Form Modal */}
      <Modal
        isOpen={isPhaseModalOpen}
        onClose={() => {
          setIsPhaseModalOpen(false);
          setEditingPhase(null);
        }}
        title={editingPhase ? 'Edit Phase' : 'Add New Phase'}
        size="lg"
      >
        <PhaseForm
          phase={editingPhase || undefined}
          projectId={project.id}
          onSubmit={editingPhase ? handleUpdatePhase : handleCreatePhase}
          onCancel={() => {
            setIsPhaseModalOpen(false);
            setEditingPhase(null);
          }}
        />
      </Modal>

      {/* Task Form Modal */}
      <Modal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setEditingTask(null);
          setSelectedPhase(null);
        }}
        title={editingTask ? 'Edit Task' : 'Add New Task'}
        size="lg"
      >
        {selectedPhase && (
          <TaskForm
            task={editingTask || undefined}
            phaseId={selectedPhase.id}
            onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
            onCancel={() => {
              setIsTaskModalOpen(false);
              setEditingTask(null);
              setSelectedPhase(null);
            }}
          />
        )}
      </Modal>
    </div>
  );
};

export default ProjectSchedule;