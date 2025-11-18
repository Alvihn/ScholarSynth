
import React from 'react';
import { SubscriptionState } from '../types';
import { SparklesIcon } from './Icons';

interface SubscriptionManagerProps {
  subscription: SubscriptionState | null;
  onUpgradeClick: () => void;
}

const SubscriptionManager: React.FC<SubscriptionManagerProps> = ({ subscription, onUpgradeClick }) => {
  if (!subscription) return null;

  const getDaysRemaining = () => {
    if (subscription.trial !== 'active' || !subscription.expiry) return 0;
    const days = Math.ceil((subscription.expiry - Date.now()) / (1000 * 60 * 60 * 24));
    return Math.max(0, days);
  };

  const daysRemaining = getDaysRemaining();

  return (
    <div className="bg-slate-100 dark:bg-slate-900/50 p-4 rounded-lg">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            {subscription.tier === 'free' && subscription.trial === 'active' ? 'Pro Trial' : `Current Plan: ${subscription.tier.charAt(0).toUpperCase() + subscription.tier.slice(1)}`}
          </p>
          {subscription.trial === 'active' && daysRemaining > 0 && (
            <p className="text-xs text-slate-500 dark:text-slate-400">{daysRemaining} {daysRemaining === 1 ? 'day' : 'days'} remaining</p>
          )}
           {subscription.trial === 'expired' && (
            <p className="text-xs text-yellow-600 dark:text-yellow-400">Your trial has expired.</p>
          )}
        </div>
        {(subscription.tier === 'free') && (
            <button 
                onClick={onUpgradeClick}
                className="flex items-center gap-1.5 text-sm font-semibold bg-gradient-to-r from-yellow-400 to-amber-500 text-yellow-900 px-3 py-1.5 rounded-md hover:from-yellow-500 hover:to-amber-600 transition-all shadow-sm"
            >
                <SparklesIcon className="h-4 w-4" />
                Upgrade
            </button>
        )}
      </div>
       {subscription.trial === 'active' && (
        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 mt-2">
            <div 
                className="bg-blue-600 h-1.5 rounded-full" 
                style={{ width: `${(daysRemaining / 3) * 100}%` }}
            ></div>
        </div>
      )}
    </div>
  );
};

export default SubscriptionManager;
