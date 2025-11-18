
import React, { useState, useCallback, useEffect } from 'react';
import { UploadIcon } from './Icons';

interface FileUploaderProps {
  onFilesAdded: (files: File[]) => void;
}

const FileUploader: React.FC<FileUploaderProps> = ({ onFilesAdded }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState<Array<{ file: File; progress: number; id: string; done: boolean }>>([]);

  const handleUpload = useCallback((files: File[]) => {
    const newUploads = files.map(file => ({
      file,
      progress: 0,
      id: `${file.name}-${file.lastModified}-${Math.random()}`,
      done: false,
    }));
    setUploadingFiles(prev => [...prev, ...newUploads]);
  }, []);
  
  useEffect(() => {
    const activeUploads = uploadingFiles.filter(f => !f.done);
    if (activeUploads.length === 0) return;

    const interval = setInterval(() => {
      setUploadingFiles(prev => {
        const updatedFiles = prev.map(f => {
          if (f.done) return f;
          
          const newProgress = f.progress + 5 + Math.random() * 10;
          const progress = Math.min(newProgress, 100);
          
          if (progress >= 100 && !f.done) {
            onFilesAdded([f.file]);
            return { ...f, progress: 100, done: true };
          }
          
          return { ...f, progress };
        });

        if (updatedFiles.every(f => f.done)) {
            setTimeout(() => setUploadingFiles([]), 1500);
        }
        
        return updatedFiles;
      });
    }, 150);

    return () => clearInterval(interval);
  }, [uploadingFiles, onFilesAdded]);


  const handleDragEnter = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    if (files && files.length > 0) {
      handleUpload(files);
      e.dataTransfer.clearData();
    }
  }, [handleUpload]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      handleUpload(files);
      // Reset file input to allow uploading the same file again
      e.target.value = '';
    }
  };

  const dragDropClasses = isDragging
    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
    : 'border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/50 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-slate-100 dark:hover:bg-slate-700';

  return (
    <div className="mb-6">
       {uploadingFiles.length > 0 && (
        <div className="mb-4 space-y-3">
          {uploadingFiles.map(upload => (
            <div key={upload.id}>
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="truncate text-slate-600 dark:text-slate-300 font-medium pr-2" title={upload.file.name}>{upload.file.name}</span>
                <span className="font-mono text-slate-500 dark:text-slate-400">{Math.round(upload.progress)}%</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-600 rounded-full h-1.5">
                <div 
                  className={`h-1.5 rounded-full transition-all duration-150 ease-linear ${upload.done ? 'bg-green-500' : 'bg-blue-600'}`}
                  style={{ width: `${upload.progress}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      )}
      <label
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center w-full h-32 px-4 transition-colors duration-200 border-2 border-dashed rounded-lg cursor-pointer ${dragDropClasses}`}
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
          <UploadIcon className="w-10 h-10 mb-3 text-slate-400 dark:text-slate-500" />
          <p className="mb-2 text-sm text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-blue-600 dark:text-blue-400">Click to upload</span> or drag and drop
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500">PDF, DOCX, TXT, etc.</p>
        </div>
        <input
          type="file"
          multiple
          className="hidden"
          onChange={handleFileChange}
          accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
        />
      </label>
    </div>
  );
};

export default FileUploader;
