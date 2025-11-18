
import React from 'react';
import { UploadIcon, BrainCircuitIcon, CitationIcon, CloseIcon } from './Icons';

interface TutorialProps {
  onClose: () => void;
}

const TutorialStep: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode; step: number }> = ({ icon, title, children, step }) => (
    <div className="flex items-start gap-4">
        <div className="flex-shrink-0 flex flex-col items-center">
            <div className="w-12 h-12 bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center text-blue-600 dark:text-blue-400">
                {icon}
            </div>
             <div className="font-bold text-blue-600 dark:text-blue-400 mt-2">STEP {step}</div>
        </div>
        <div>
            <h4 className="font-bold text-lg text-slate-800 dark:text-slate-100">{title}</h4>
            <p className="text-slate-600 dark:text-slate-400 mt-1">{children}</p>
        </div>
    </div>
);


const Tutorial: React.FC<TutorialProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl m-4 p-8 relative transform transition-all animate-slide-up">
        <button 
            onClick={onClose} 
            className="absolute top-4 right-4 p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full"
            aria-label="Close tutorial"
        >
          <CloseIcon className="h-6 w-6" />
        </button>
        
        <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Welcome to ScholarSynth!</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-2">Your personal research assistant. Here’s how to get started in 3 easy steps:</p>
        </div>

        <div className="space-y-8">
            <TutorialStep icon={<UploadIcon className="h-6 w-6" />} title="Upload Your Corpus" step={1}>
                Click or drag-and-drop your research papers, notes, and other documents into the "Research Corpus" sidebar.
            </TutorialStep>
            <TutorialStep icon={<BrainCircuitIcon className="h-6 w-6" />} title="Ask Your Questions" step={2}>
                Use the chat interface to ask questions. ScholarSynth will generate answers based only on the documents you've provided.
            </TutorialStep>
            <TutorialStep icon={<CitationIcon className="h-6 w-6" />} title="Verify with Citations" step={3}>
                Click the superscript numbers <sup className="inline-block font-bold bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full w-5 h-5 text-center leading-5 mx-0.5">1</sup> to instantly jump to the source citation and verify the information.
            </TutorialStep>
        </div>
        
        <div className="text-center mt-10">
            <button
                onClick={onClose}
                className="bg-blue-600 text-white font-semibold py-3 px-8 rounded-lg hover:bg-blue-700 transition-colors"
            >
                Got It, Let's Start!
            </button>
        </div>
      </div>
    </div>
  );
};

export default Tutorial;
