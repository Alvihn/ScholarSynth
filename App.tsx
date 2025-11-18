
import React, { useState, useCallback, useEffect } from 'react';
import FileUploader from './components/FileUploader';
import FileList from './components/FileList';
import ChatInterface from './components/ChatInterface';
import LandingPage from './components/LandingPage';
import Tutorial from './components/Tutorial';
import ProjectsManager from './components/ProjectsManager';
import DocumentViewer from './components/DocumentViewer';
import PaywallModal from './components/PaywallModal';
import AuthModal from './components/AuthModal';
import SubscriptionManager from './components/SubscriptionManager';
import { ArrowDownTrayIcon, CloseIcon, DocumentIcon, LogoIcon, MagnifyingGlassIcon, MoonIcon, SunIcon, SparklesIcon } from './components/Icons';
import type { ChatMessage, Project, Citation, SubscriptionState, SubscriptionTier } from './types';
import { streamGroundedResponse } from './services/geminiService';

type Theme = 'light' | 'dark';
type AuthState = 'unauthenticated' | 'authenticated';
type AuthAction = 'login' | 'signup';

const initialProjects = (): Project[] => {
  try {
    const savedProjects = localStorage.getItem('scholarsynth-projects');
    if (savedProjects) {
        return JSON.parse(savedProjects);
    }
  } catch (error) {
    console.error("Failed to parse projects from localStorage", error);
  }
  return [{ id: Date.now(), name: 'My First Project', messages: [] }];
};

const THREE_DAYS_IN_MS = 3 * 24 * 60 * 60 * 1000;

export default function App(): React.ReactElement {
  const [authState, setAuthState] = useState<AuthState>('unauthenticated');
  const [showAuthModal, setShowAuthModal] = useState<{isOpen: boolean; action: AuthAction}>({isOpen: false, action: 'signup'});
  
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [activeProjectId, setActiveProjectId] = useState<number | null>(projects[0]?.id || null);
  const [filesByProjectId, setFilesByProjectId] = useState<Record<number, File[]>>({});
  
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [prefilledQuery, setPrefilledQuery] = useState<{ text: string; key: number }>({ text: '', key: 0 });
  const [theme, setTheme] = useState<Theme>('light');
  const [showTutorial, setShowTutorial] = useState<boolean>(false);
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [multiSelectedFiles, setMultiSelectedFiles] = useState<File[]>([]);

  const [subscription, setSubscription] = useState<SubscriptionState | null>(null);
  const [showPaywall, setShowPaywall] = useState(false);
  const [paywallTrigger, setPaywallTrigger] = useState<number>(0);

  const [docViewer, setDocViewer] = useState<{isOpen: boolean; file: File | null; citation: Citation | null}>({isOpen: false, file: null, citation: null});
  const [searchQuery, setSearchQuery] = useState('');

  const activeProject = projects.find(p => p.id === activeProjectId);
  const activeFiles = activeProjectId ? (filesByProjectId[activeProjectId] || []) : [];
  const activeMessages = activeProject?.messages || [];
  
  // Check for existing session on initial load
  useEffect(() => {
    const savedSession = localStorage.getItem('scholarsynth-auth');
    if (savedSession === 'true') {
      setAuthState('authenticated');
    }
    const savedTheme = localStorage.getItem('scholarsynth-theme') as Theme;
    if (savedTheme) setTheme(savedTheme);
  }, []);
  
  // Manage subscription state when authenticated
  useEffect(() => {
    if (authState !== 'authenticated') return;

    const savedSub = localStorage.getItem('scholarsynth-subscription');
    let currentSub: SubscriptionState;

    if (savedSub) {
      currentSub = JSON.parse(savedSub);
      // Check for trial expiry
      if (currentSub.trial === 'active' && currentSub.expiry && Date.now() > currentSub.expiry) {
        currentSub.tier = 'free';
        currentSub.trial = 'expired';
        localStorage.setItem('scholarsynth-subscription', JSON.stringify(currentSub));
      }
    } else {
      // This case is handled by signup, but as a fallback.
      currentSub = { tier: 'free', trial: 'none' };
      localStorage.setItem('scholarsynth-subscription', JSON.stringify(currentSub));
    }
    setSubscription(currentSub);
    
    // Tutorial for authenticated users
    const hasSeenTutorial = localStorage.getItem('scholarsynth-tutorial-seen');
    if (!hasSeenTutorial) setShowTutorial(true);

  }, [authState]);


  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('scholarsynth-theme', theme);
  }, [theme]);
  
  useEffect(() => {
    localStorage.setItem('scholarsynth-projects', JSON.stringify(projects));
  }, [projects]);
  
  const handleAuthAction = (action: AuthAction) => setShowAuthModal({isOpen: true, action});
  
  const handleSignUp = () => {
     // Start a 3-day free trial for new users
    const trialExpiry = Date.now() + THREE_DAYS_IN_MS;
    const trialSub: SubscriptionState = { tier: 'pro', trial: 'active', expiry: trialExpiry };
    localStorage.setItem('scholarsynth-subscription', JSON.stringify(trialSub));
    setSubscription(trialSub);

    localStorage.setItem('scholarsynth-auth', 'true');
    setAuthState('authenticated');
    setShowAuthModal({isOpen: false, action: 'signup'});
  };
  
  const handleLogin = () => {
     localStorage.setItem('scholarsynth-auth', 'true');
     setAuthState('authenticated');
     setShowAuthModal({isOpen: false, action: 'login'});
  }

  const handleCloseTutorial = () => {
    setShowTutorial(false);
    localStorage.setItem('scholarsynth-tutorial-seen', 'true');
  };

  const toggleTheme = () => setTheme(prev => (prev === 'light' ? 'dark' : 'light'));

  const handleProjectCreated = (name: string) => {
    const newProject: Project = { id: Date.now(), name, messages: [] };
    setProjects(prev => [...prev, newProject]);
    setActiveProjectId(newProject.id);
  };

  const handleFilesAdded = (newFiles: File[]) => {
    if (!activeProjectId) return;
    setFilesByProjectId(prev => {
        const existingFiles = prev[activeProjectId] || [];
        const uniqueNewFiles = newFiles.filter(nf => !existingFiles.some(ef => ef.name === nf.name && ef.lastModified === nf.lastModified));
        return {
            ...prev,
            [activeProjectId]: [...existingFiles, ...uniqueNewFiles]
        }
    });
  };

  const handleFilesRemoved = (filesToRemove: File[]) => {
    if (!activeProjectId) return;
    const fileKeysToRemove = new Set(filesToRemove.map(f => `${f.name}-${f.lastModified}`));

    setFilesByProjectId(prev => ({
        ...prev,
        [activeProjectId]: (prev[activeProjectId] || []).filter(f => !fileKeysToRemove.has(`${f.name}-${f.lastModified}`))
    }));

    setMultiSelectedFiles(prev => prev.filter(f => !fileKeysToRemove.has(`${f.name}-${f.lastModified}`)));
    if (selectedFile && fileKeysToRemove.has(`${selectedFile.name}-${selectedFile.lastModified}`)) {
        setSelectedFile(null);
    }
  };

  const updateMessageInProject = (projectId: number, messageId: number, updateFn: (msg: ChatMessage) => ChatMessage) => {
      setProjects(prev => prev.map(p => 
          p.id === projectId
              ? { ...p, messages: p.messages.map(msg => msg.id === messageId ? updateFn(msg) : msg) }
              : p
      ));
  };
  
  const addMessageToProject = (projectId: number, message: ChatMessage) => {
      setProjects(prev => prev.map(p => 
          p.id === projectId
              ? { ...p, messages: [...p.messages, message] }
              : p
      ));
  }

  const handleSendMessage = useCallback(async (query: string) => {
    if (!query.trim() || isLoading || !activeProjectId) return;

    const userMessage: ChatMessage = { id: Date.now(), role: 'user', content: query };
    addMessageToProject(activeProjectId, userMessage);
    setIsLoading(true);

    const assistantMessageId = Date.now() + 1;
    const assistantPlaceholder: ChatMessage = { id: assistantMessageId, role: 'assistant', content: '', isLoading: true };
    addMessageToProject(activeProjectId, assistantPlaceholder);

    try {
      const stream = streamGroundedResponse(query, activeFiles);
      for await (const chunk of stream) {
        updateMessageInProject(activeProjectId, assistantMessageId, msg => ({
            ...msg,
            content: msg.content + (chunk.textChunk || ''),
            citations: chunk.isFinal ? chunk.citations : msg.citations,
            isLoading: !chunk.isFinal,
        }));
      }
    } catch (error) {
      console.error("Error fetching response:", error);
      updateMessageInProject(activeProjectId, assistantMessageId, msg => ({
          ...msg, content: 'Sorry, I encountered an error. Please try again.', isError: true, isLoading: false
      }));
    } finally { setIsLoading(false); }
  }, [activeFiles, isLoading, activeProjectId]);

  const checkProFeature = (callback: () => void) => {
    if (subscription && (subscription.tier !== 'free' || subscription.trial === 'active')) {
      callback();
    } else {
      setShowPaywall(true);
      setPaywallTrigger(Date.now()); // Force re-render of modal with correct context
    }
  };
  
  const handleUpgrade = (tier: 'pro' | 'pro_plus') => {
      const newSub: SubscriptionState = { tier, trial: 'none' };
      setSubscription(newSub);
      localStorage.setItem('scholarsynth-subscription', JSON.stringify(newSub));
      setShowPaywall(false);
  };

  const handleAskAboutFiles = useCallback((files: File[], action: 'summarize' | 'analyze') => {
    let query = '';
    const fileNames = files.map(f => `"${f.name}"`).join(', ');

    const performAction = () => {
        if (action === 'summarize') {
            query = files.length === 1
                ? `Summarize the key findings in "${files[0].name}".`
                : `Provide a concise summary comparing and contrasting the key themes from the following documents: ${fileNames}.`;
        } else if (action === 'analyze') {
            query = `Analyze the following documents: ${fileNames}. Identify potential research gaps, novel contributions, and any conflicting findings between them. Structure your analysis clearly.`;
        }
        if (files.length === 1) setSelectedFile(files[0]);
        else setSelectedFile(null);
        setMultiSelectedFiles([]);
        setPrefilledQuery({ text: query, key: Date.now() });
    };

    const isProAction = files.length > 1 || action === 'analyze';
    if (isProAction) {
        checkProFeature(performAction);
    } else {
        performAction();
    }
  }, [subscription]);

  const handleFeedback = useCallback((messageId: number, feedback: 'up' | 'down') => {
    if (!activeProjectId) return;
    updateMessageInProject(activeProjectId, messageId, msg => ({ ...msg, feedback: msg.feedback === feedback ? undefined : feedback }));
  }, [activeProjectId]);
  
  const handleViewCitation = (citation: Citation) => {
    const file = activeFiles.find(f => f.name === citation.documentName);
    if(file) setDocViewer({ isOpen: true, file, citation });
    else alert(`Could not find document "${citation.documentName}" in the current corpus.`);
  };
  
  const handleFileSelected = (file: File | null) => {
    setSelectedFile(file);
    setMultiSelectedFiles([]);
  };

  const handleMultiSelectionChange = (toggledFile: File) => {
    setMultiSelectedFiles(prev => {
        const isSelected = prev.some(f => f.name === toggledFile.name && f.lastModified === toggledFile.lastModified);
        return isSelected
          ? prev.filter(f => !(f.name === toggledFile.name && f.lastModified === toggledFile.lastModified))
          : [...prev, toggledFile];
    });
    setSelectedFile(null);
  };
  
  const exportChatAsMarkdown = () => {
    if (!activeProject) return;
    let markdownContent = `# Chat Export: ${activeProject.name}\n\n`;
    activeMessages.forEach(msg => {
      markdownContent += msg.role === 'user'
        ? `> **You:** ${msg.content}\n\n`
        : `**ScholarSynth:**\n${msg.content}\n\n`;
    });
    const blob = new Blob([markdownContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeProject.name.replace(/\s/g, '_')}_export.md`;
    a.click();
    URL.revokeObjectURL(url);
  };
  
  if (authState === 'unauthenticated') {
    return <LandingPage onAuthAction={handleAuthAction} />;
  }

  return (
    <div className="flex h-screen font-sans text-slate-800 bg-slate-100 dark:bg-slate-900 dark:text-slate-200">
      {showTutorial && <Tutorial onClose={handleCloseTutorial} />}
      {docViewer.isOpen && docViewer.file && docViewer.citation && (
          <DocumentViewer file={docViewer.file} citation={docViewer.citation} onClose={() => setDocViewer({isOpen: false, file: null, citation: null})} />
      )}
      <PaywallModal isOpen={showPaywall} onClose={() => setShowPaywall(false)} onUpgrade={handleUpgrade} trialStatus={subscription?.trial} key={paywallTrigger} />
      {showAuthModal.isOpen && <AuthModal initialTab={showAuthModal.action} onClose={() => setShowAuthModal({isOpen: false, action: 'signup'})} onLogin={handleLogin} onSignUp={handleSignUp} />}
      
      <aside className="w-1/3 max-w-sm h-full flex flex-col bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 shadow-sm">
        <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center space-x-3 bg-slate-50 dark:bg-slate-900/50">
          <LogoIcon className="h-7 w-7 text-blue-600" />
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">ScholarSynth</h1>
        </header>

        <ProjectsManager projects={projects} activeProjectId={activeProjectId} onProjectSelected={setActiveProjectId} onProjectCreated={handleProjectCreated} />
        
        <div className="flex-grow p-4 overflow-y-auto relative">
          {activeProjectId ? (
            <>
              <FileUploader onFilesAdded={handleFilesAdded} />
              <FileList
                files={activeFiles}
                selectedFile={selectedFile}
                onFileSelected={handleFileSelected}
                multiSelectedFiles={multiSelectedFiles}
                onMultiSelectionChange={handleMultiSelectionChange}
                onFilesRemoved={handleFilesRemoved}
                onAskAboutFiles={handleAskAboutFiles}
                subscription={subscription}
              />
            </>
          ) : (
             <div className="text-center py-10">
                <p className="text-slate-500 dark:text-slate-400">No project selected.</p>
                <p className="text-sm text-slate-400 dark:text-slate-500">Create or select a project to begin.</p>
              </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-700">
            <SubscriptionManager 
                subscription={subscription} 
                onUpgradeClick={() => {
                    setShowPaywall(true);
                    setPaywallTrigger(Date.now());
                }}
            />
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen">
         <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between bg-white dark:bg-slate-800 shadow-sm">
          <div className="flex items-center space-x-3 min-w-0">
            {selectedFile ? <DocumentIcon className="h-8 w-8 text-slate-500 dark:text-slate-400 flex-shrink-0" /> : <LogoIcon className="h-8 w-8 text-blue-600 flex-shrink-0" />}
            <div className="min-w-0">
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 truncate" title={selectedFile?.name ?? activeProject?.name}>
                {selectedFile ? selectedFile.name : activeProject?.name ?? 'No Project'}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {selectedFile ? 'Focus mode: Active' : 'Grounded answers from your private documents'}
              </p>
            </div>
             {selectedFile && (
              <button onClick={() => setSelectedFile(null)} className="ml-3 p-1.5 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700" aria-label="Clear file selection"><CloseIcon className="h-5 w-5" /></button>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <div className="relative">
              <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
              <input type="text" placeholder="Search chat..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-48 pl-10 pr-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="relative group">
                <button onClick={() => checkProFeature(exportChatAsMarkdown)} disabled={!activeProject} className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-50" aria-label="Export chat">
                    <ArrowDownTrayIcon className="h-6 w-6" />
                </button>
                {subscription?.tier === 'free' && subscription?.trial !== 'active' && (
                    <div className="absolute -top-1 -right-1.5 px-1.5 py-0.5 bg-yellow-400 text-yellow-900 text-[9px] font-bold rounded-full pointer-events-none">PRO</div>
                )}
            </div>
            <button onClick={toggleTheme} className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700" aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
              {theme === 'light' ? <MoonIcon className="h-6 w-6" /> : <SunIcon className="h-6 w-6" />}
            </button>
          </div>
        </header>
        <ChatInterface messages={activeMessages} isLoading={isLoading} onSendMessage={handleSendMessage} corpusIsEmpty={activeFiles.length === 0} prefilledQuery={prefilledQuery} onFeedback={handleFeedback} selectedFile={selectedFile} onViewCitation={handleViewCitation} searchQuery={searchQuery} activeProject={activeProject} />
      </main>
    </div>
  );
}
