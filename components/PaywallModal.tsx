import React from 'react';
import { CloseIcon, SparklesIcon, LockClosedIcon, LightBulbIcon, ArrowDownTrayIcon, ChatBubbleBottomCenterTextIcon } from './Icons';

interface PaywallModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgrade: (tier: 'pro' | 'pro_plus') => void;
  trialStatus?: 'none' | 'active' | 'expired';
}

const ProFeature: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode; }> = ({ icon, title, children }) => (
    <li className="flex items-start gap-4">
        <div className="flex-shrink-0 w-10 h-10 bg-blue-100 dark:bg-blue-900/50 rounded-lg flex items-center justify-center text-blue-600 dark:text-blue-400">{icon}</div>
        <div>
            <h4 className="font-semibold text-slate-800 dark:text-slate-100">{title}</h4>
            <p className="text-sm text-slate-600 dark:text-slate-400">{children}</p>
        </div>
    </li>
);

const PlanCard: React.FC<{
    tier: 'pro' | 'pro_plus';
    price: number;
    description: string;
    features: string[];
    onUpgrade: (tier: 'pro' | 'pro_plus') => void;
    isPopular?: boolean;
}> = ({ tier, price, description, features, onUpgrade, isPopular }) => (
    <div className={`p-6 rounded-lg border ${isPopular ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-slate-200 dark:border-slate-700'}`}>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">{tier === 'pro' ? 'Pro' : 'Pro Plus'}</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{description}</p>
        <p className="text-4xl font-extrabold text-slate-900 dark:text-white mt-4">${price}<span className="text-base font-medium text-slate-500 dark:text-slate-400">/mo</span></p>
        <ul className="text-sm space-y-2 mt-6 text-slate-600 dark:text-slate-300">
            {features.map(f => <li key={f} className="flex items-center gap-2"><SparklesIcon className="h-4 w-4 text-blue-500"/>{f}</li>)}
        </ul>
        <button
            onClick={() => onUpgrade(tier)}
            className={`w-full mt-8 flex items-center justify-center gap-2 font-semibold py-2.5 px-6 rounded-lg transition-colors ${isPopular ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500'}`}
        >
            <LockClosedIcon className="h-5 w-5"/>
            Upgrade to {tier === 'pro' ? 'Pro' : 'Pro Plus'}
        </button>
    </div>
);


const PaywallModal: React.FC<PaywallModalProps> = ({ isOpen, onClose, onUpgrade, trialStatus }) => {
  if (!isOpen) return null;

  const getTitle = () => {
    if (trialStatus === 'expired') return 'Your Pro Trial Has Ended';
    return 'Unlock ScholarSynth Pro';
  };
  
  const getSubtitle = () => {
     if (trialStatus === 'expired') return 'Please upgrade to continue using Pro features. Your research is waiting!';
     return 'Supercharge your research with advanced AI tools, multi-document analysis, and more.';
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-3xl m-4 p-8 relative transform transition-all animate-slide-up">
        <button onClick={onClose} className="absolute top-4 right-4 p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full" aria-label="Close"><CloseIcon className="h-6 w-6" /></button>
        
        <div className="text-center">
            <div className="inline-block p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full mb-4"><SparklesIcon className="h-8 w-8 text-white" /></div>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">{getTitle()}</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-md mx-auto">{getSubtitle()}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-8">
            <PlanCard
                tier="pro"
                price={10}
                description="For students & individual researchers."
                features={['Advanced Document Analysis', 'Multi-Document Summaries', 'Export Conversations']}
                onUpgrade={onUpgrade}
                isPopular
            />
            <PlanCard
                tier="pro_plus"
                price={20}
                description="For power users & research teams."
                features={['All Pro features', 'Larger file uploads', 'Higher usage limits', 'Priority support']}
                onUpgrade={onUpgrade}
            />
        </div>
        
        <div className="text-center">
             <button onClick={onClose} className="text-sm text-slate-500 hover:underline">Maybe Later</button>
        </div>
      </div>
    </div>
  );
};

export default PaywallModal;