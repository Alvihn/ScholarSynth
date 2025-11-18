
import React from 'react';
import type { Citation } from '../types';
import { CloseIcon, DocumentIcon } from './Icons';

interface DocumentViewerProps {
  file: File;
  citation: Citation;
  onClose: () => void;
}

const DocumentViewer: React.FC<DocumentViewerProps> = ({ file, citation, onClose }) => {
    
    // Simulate some text around the citation for context
    const surroundingText = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.";

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in p-4">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-2xl w-full max-w-3xl h-[90vh] flex flex-col">
            <header className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700 flex-shrink-0">
                <div className="flex items-center space-x-3 min-w-0">
                    <DocumentIcon className="h-6 w-6 text-slate-500 dark:text-slate-400 flex-shrink-0" />
                    <div className="min-w-0">
                        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 truncate" title={file.name}>
                            {file.name}
                        </h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Viewing citation from page {citation.pageNumber}
                        </p>
                    </div>
                </div>
                <button 
                    onClick={onClose} 
                    className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full"
                    aria-label="Close document viewer"
                >
                    <CloseIcon className="h-6 w-6" />
                </button>
            </header>
            <main className="flex-grow p-6 overflow-y-auto">
                <div className="prose prose-sm dark:prose-invert max-w-none">
                    <p className="text-slate-500 dark:text-slate-400">{surroundingText}</p>
                    <blockquote className="border-l-4 border-blue-500 bg-blue-50 dark:bg-blue-900/20 p-4 rounded-r-md my-4">
                        <p className="font-semibold text-slate-800 dark:text-slate-200">
                            {citation.text}
                        </p>
                    </blockquote>
                    <p className="text-slate-500 dark:text-slate-400">{surroundingText}</p>
                     <p className="text-slate-500 dark:text-slate-400 mt-4">{surroundingText}</p>
                </div>
            </main>
          </div>
        </div>
    );
};

export default DocumentViewer;
