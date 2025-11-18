import React, { useState, useRef, useEffect } from 'react';
import { DocumentIcon, TrashIcon, ChatBubbleBottomCenterTextIcon, LightBulbIcon } from './Icons';
import type { SubscriptionState } from '../types';

interface FileListProps {
  files: File[];
  selectedFile: File | null;
  multiSelectedFiles: File[];
  onFileSelected: (file: File | null) => void;
  onMultiSelectionChange: (file: File) => void;
  onFilesRemoved: (files: File[]) => void;
  onAskAboutFiles: (files: File[], action: 'summarize' | 'analyze') => void;
  subscription: SubscriptionState | null;
}

interface ContextMenu {
  visible: boolean;
  x: number;
  y: number;
  selectedFile: File | null;
}

const ProBadge = () => (
    <span className="ml-1.5 px-1.5 py-0.5 text-[9px] font-bold tracking-wider uppercase bg-yellow-400 text-yellow-900 rounded-full">
        Pro
    </span>
);

const FileList: React.FC<FileListProps> = ({ files, selectedFile, multiSelectedFiles, onFileSelected, onMultiSelectionChange, onFilesRemoved, onAskAboutFiles, subscription }) => {
  const [hoveredFile, setHoveredFile] = useState<File | null>(null);
  const [contextMenu, setContextMenu] = useState<ContextMenu>({ visible: false, x: 0, y: 0, selectedFile: null });
  const [filesToDelete, setFilesToDelete] = useState<File[]>([]);
  const contextMenuRef = useRef<HTMLDivElement>(null);

  const isProUser = subscription?.tier !== 'free' || subscription?.trial === 'active';

  const handleContextMenu = (e: React.MouseEvent, file: File) => {
    e.preventDefault();
    setContextMenu({ visible: true, x: e.clientX, y: e.clientY, selectedFile: file });
  };

  const handleCloseContextMenu = () => {
    setContextMenu({ ...contextMenu, visible: false });
  };
  
  const handleContextMenuItemClick = (action: 'summarize') => {
      if (contextMenu.selectedFile) {
          onAskAboutFiles([contextMenu.selectedFile], action);
      }
      handleCloseContextMenu();
  };
  
  const confirmRemove = () => {
    if (filesToDelete.length > 0) {
        onFilesRemoved(filesToDelete);
        setFilesToDelete([]);
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (contextMenuRef.current && !contextMenuRef.current.contains(e.target as Node)) {
        handleCloseContextMenu();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [contextMenuRef]);

  if (files.length === 0) {
    return (
      <div className="text-center py-10">
        <p className="text-slate-500 dark:text-slate-400">Your research corpus is empty.</p>
        <p className="text-sm text-slate-400 dark:text-slate-500">Upload documents to begin.</p>
      </div>
    );
  }

  return (
    <div className="relative pb-20">
      <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-2"> Corpus Documents</h3>
      <ul className="space-y-2">
        {files.map((file, index) => {
          const isFocused = selectedFile === file;
          const isMultiSelected = multiSelectedFiles.includes(file);
          return (
            <li
              key={`${file.name}-${file.lastModified}-${index}`}
              onClick={() => onFileSelected(file)}
              onContextMenu={(e) => handleContextMenu(e, file)}
              className={`group flex items-center justify-between p-2 text-sm rounded-md shadow-sm transition-all cursor-pointer border ${
                isFocused 
                ? 'bg-blue-100 dark:bg-blue-900/50 border-blue-500 dark:border-blue-600 ring-2 ring-blue-500' 
                : isMultiSelected
                ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-400 dark:border-blue-700'
                : 'bg-white dark:bg-slate-700/50 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <div className="flex items-center truncate flex-grow min-w-0 mr-2 text-left" >
                <input
                    type="checkbox"
                    checked={isMultiSelected}
                    onChange={(e) => { e.stopPropagation(); onMultiSelectionChange(file); }}
                    onClick={(e) => e.stopPropagation()}
                    className="mr-3 h-4 w-4 rounded border-slate-400 dark:border-slate-500 text-blue-600 focus:ring-blue-500 bg-transparent dark:bg-slate-600 dark:checked:bg-blue-600 dark:checked:border-blue-600"
                    aria-label={`Select ${file.name}`}
                />
                <DocumentIcon className="h-5 w-5 mr-3 text-slate-400 dark:text-slate-500 flex-shrink-0" />
                <span className="truncate" title={file.name}>{file.name}</span>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); setFilesToDelete([file]); }}
                className="p-1 text-slate-400 dark:text-slate-500 hover:text-red-500 rounded-full hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors flex-shrink-0 opacity-0 group-hover:opacity-100 focus:opacity-100"
                aria-label={`Remove ${file.name}`}
              >
                <TrashIcon className="h-4 w-4" />
              </button>
            </li>
          )
        })}
      </ul>
      
      {multiSelectedFiles.length > 0 && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-auto sm:w-auto sm:mx-auto z-20 animate-slide-up" style={{left: 'calc(16.666667% - 200px)'}}>
            <div className="flex items-center justify-between p-2 bg-slate-800 dark:bg-slate-700 text-white rounded-lg shadow-2xl">
                <span className="text-sm font-semibold px-2">{multiSelectedFiles.length} selected</span>
                <div className="h-6 w-px bg-slate-600 dark:bg-slate-500 mx-2"></div>
                <div className="flex items-center space-x-1">
                    <button 
                        onClick={() => onAskAboutFiles(multiSelectedFiles, 'summarize')}
                        className="px-3 py-1.5 rounded-md hover:bg-slate-700 dark:hover:bg-slate-600 transition-colors flex items-center text-sm"
                    >
                        <ChatBubbleBottomCenterTextIcon className="h-5 w-5 mr-1.5"/>
                        Summarize
                        {!isProUser && <ProBadge />}
                    </button>
                     <button 
                        onClick={() => onAskAboutFiles(multiSelectedFiles, 'analyze')}
                        className="px-3 py-1.5 rounded-md hover:bg-slate-700 dark:hover:bg-slate-600 transition-colors flex items-center text-sm"
                    >
                        <LightBulbIcon className="h-5 w-5 mr-1.5"/>
                        Analyze
                        {!isProUser && <ProBadge />}
                    </button>
                    <button 
                        onClick={() => setFilesToDelete(multiSelectedFiles)}
                        className="px-3 py-1.5 rounded-md hover:bg-slate-700 dark:hover:bg-slate-600 transition-colors flex items-center text-sm"
                    >
                        <TrashIcon className="h-5 w-5 mr-1.5"/>
                        Delete
                    </button>
                </div>
            </div>
        </div>
      )}

      {contextMenu.visible && (
        <div ref={contextMenuRef} style={{ top: contextMenu.y, left: contextMenu.x }} className="fixed z-50 w-56 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md shadow-lg py-1 animate-fade-in-fast">
          <div className="px-3 py-1.5 text-sm font-semibold text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-700 truncate">{contextMenu.selectedFile?.name}</div>
          <button onClick={() => handleContextMenuItemClick('summarize')} className="block w-full text-left px-3 py-1.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700">Summarize this document</button>
        </div>
      )}

      {filesToDelete.length > 0 && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl p-6 w-full max-w-sm m-4 animate-slide-up">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Confirm Deletion</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Are you sure you want to remove {filesToDelete.length > 1 ? `${filesToDelete.length} documents` : <span className="font-medium">"{filesToDelete[0].name}"</span>}? This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end space-x-3">
              <button onClick={() => setFilesToDelete([])} className="px-4 py-2 rounded-md text-sm font-semibold bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">Cancel</button>
              <button onClick={confirmRemove} className="px-4 py-2 rounded-md text-sm font-semibold text-white bg-red-600 hover:bg-red-700 transition-colors">Remove</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileList;