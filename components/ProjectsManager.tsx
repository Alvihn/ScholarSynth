
import React, { useState } from 'react';
import type { Project } from '../types';
import { ChevronUpDownIcon, FolderPlusIcon } from './Icons';

interface ProjectsManagerProps {
  projects: Project[];
  activeProjectId: number | null;
  onProjectSelected: (id: number) => void;
  onProjectCreated: (name: string) => void;
}

const ProjectsManager: React.FC<ProjectsManagerProps> = ({ projects, activeProjectId, onProjectSelected, onProjectCreated }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  
  const handleOpenCreateModal = () => {
    setNewProjectName(`Untitled Project ${projects.length + 1}`);
    setIsModalOpen(true);
  };

  const handleCreateProject = () => {
    if (newProjectName.trim()) {
      onProjectCreated(newProjectName.trim());
      setNewProjectName('');
      setIsModalOpen(false);
    }
  };

  return (
    <div className="p-4 border-b border-slate-200 dark:border-slate-700">
      <div className="flex items-center justify-between">
        <div className="relative w-full mr-2">
           <select
                value={activeProjectId || ''}
                onChange={(e) => onProjectSelected(Number(e.target.value))}
                className="w-full pl-3 pr-10 py-2 text-sm font-semibold bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label="Select Project"
           >
            {projects.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
            ))}
           </select>
            <ChevronUpDownIcon className="h-5 w-5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
        <button
          onClick={handleOpenCreateModal}
          className="flex-shrink-0 p-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          aria-label="Create new project"
        >
          <FolderPlusIcon className="h-5 w-5" />
        </button>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl p-6 w-full max-w-sm m-4 animate-slide-up">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Create New Project</h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Projects help you organize your research into separate topics.
            </p>
            <div className="mt-4">
              <label htmlFor="projectName" className="text-sm font-medium text-slate-700 dark:text-slate-300">Project Name</label>
              <input
                id="projectName"
                type="text"
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreateProject()}
                placeholder="e.g., Quantum Physics Research"
                className="mt-1 w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700"
                autoFocus
                onFocus={(e) => e.target.select()}
              />
            </div>
            <div className="mt-6 flex justify-end space-x-3">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-md text-sm font-semibold bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateProject}
                disabled={!newProjectName.trim()}
                className="px-4 py-2 rounded-md text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 dark:disabled:bg-blue-800 transition-colors"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectsManager;
