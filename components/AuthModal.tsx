import React, { useState } from 'react';
import { CloseIcon, LogoIcon } from './Icons';

type Tab = 'signup' | 'login';

interface AuthModalProps {
  initialTab: Tab;
  onClose: () => void;
  onLogin: () => void;
  onSignUp: () => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ initialTab, onClose, onLogin, onSignUp }) => {
  const [activeTab, setActiveTab] = useState<Tab>(initialTab);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab === 'signup') {
      onSignUp();
    } else {
      onLogin();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-sm m-4 p-8 relative transform transition-all animate-slide-up">
        <button onClick={onClose} className="absolute top-4 right-4 p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full" aria-label="Close"><CloseIcon className="h-6 w-6" /></button>
        
        <div className="text-center mb-6">
            <LogoIcon className="h-12 w-12 text-blue-600 mx-auto mb-3"/>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                {activeTab === 'signup' ? 'Create your account' : 'Welcome back'}
            </h2>
            <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
                {activeTab === 'signup' ? 'to start your 3-day Pro trial.' : 'to continue your research.'}
            </p>
        </div>

        <div className="flex border-b border-slate-200 dark:border-slate-700 mb-6">
            <button onClick={() => setActiveTab('signup')} className={`w-1/2 py-3 text-sm font-semibold transition-colors ${activeTab === 'signup' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>Sign Up</button>
            <button onClick={() => setActiveTab('login')} className={`w-1/2 py-3 text-sm font-semibold transition-colors ${activeTab === 'login' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>Log In</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300" htmlFor="email">Email</label>
                <input type="email" id="email" required placeholder="you@example.com" className="mt-1 w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700" />
            </div>
             <div>
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300" htmlFor="password">Password</label>
                <input type="password" id="password" required placeholder="••••••••" className="mt-1 w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700" />
            </div>
            <button type="submit" className="w-full bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors mt-2">
                {activeTab === 'signup' ? 'Create Account' : 'Log In'}
            </button>
        </form>
      </div>
    </div>
  );
};

export default AuthModal;