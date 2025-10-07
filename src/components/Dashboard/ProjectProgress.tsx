import React from 'react';
import { mockProjects } from '../../data/mockData';

interface ProjectProgressProps {
  onNavigate?: (tab: string) => void;
}

const ProjectProgress: React.FC<ProjectProgressProps> = ({ onNavigate }) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Project Progress</h3>
        <button
          onClick={() => onNavigate?.('projects')}
          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          View All Projects →
        </button>
      </div>
      <div className="space-y-4">
        {mockProjects.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>No projects available</p>
          </div>
        ) : (
          mockProjects.map((project) => {
            const progress = project.estimatedBudget > 0 ? (project.actualCost / project.estimatedBudget * 100) : 0;
            const statusColors = {
              active: 'bg-green-100 text-green-800',
              planning: 'bg-blue-100 text-blue-800',
              completed: 'bg-gray-100 text-gray-800',
              'on-hold': 'bg-yellow-100 text-yellow-800'
            };
            
            return (
              <div key={project.id} className="border border-gray-200 rounded-lg p-4">
                <div 
                  className="flex items-center justify-between mb-2 cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors"
                  onClick={() => onNavigate?.('projects')}
                >
                  <h4 className="font-medium text-gray-900">{project.name}</h4>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusColors[project.status]}`}>
                    {project.status}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mb-3">{project.clientName}</p>
                
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-gray-600">Budget Progress</span>
                  <span className="font-medium">{progress.toFixed(1)}%</span>
                </div>
                
                <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-300 ${
                      progress > 80 ? 'bg-red-500' : progress > 60 ? 'bg-yellow-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${Math.min(progress, 100)}%` }}
                  ></div>
                </div>
                
                <div className="flex justify-between text-xs text-gray-500">
                  <span>${project.actualCost.toLocaleString()} spent</span>
                  <span>${project.estimatedBudget.toLocaleString()} budget</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ProjectProgress;