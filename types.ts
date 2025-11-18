export interface Citation {
  documentName: string;
  pageNumber: number;
  text: string;
}

export interface ChatMessage {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  citations?: Citation[];
  isError?: boolean;
  feedback?: 'up' | 'down';
  isLoading?: boolean;
}

export interface Project {
  id: number;
  name: string;
  messages: ChatMessage[];
}

export type SubscriptionTier = 'free' | 'pro' | 'pro_plus';

export interface SubscriptionState {
  tier: SubscriptionTier;
  trial: 'none' | 'active' | 'expired';
  expiry?: number; // Timestamp
}