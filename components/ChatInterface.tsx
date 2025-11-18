
import React, { useState, useRef, useEffect } from 'react';
import Message from './Message';
import { SendIcon, SparklesIcon } from './Icons';
import type { ChatMessage, Citation, Project } from '../types';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  isLoading: boolean;
  onSendMessage: (query: string) => void;
  corpusIsEmpty: boolean;
  prefilledQuery: { text: string; key: number };
  onFeedback: (messageId: number, feedback: 'up' | 'down') => void;
  selectedFile: File | null;
  onViewCitation: (citation: Citation) => void;
  searchQuery: string;
  activeProject: Project | undefined;
}

const SuggestionButton: React.FC<{ children: React.ReactNode; onClick: () => void; }> = ({ children, onClick }) => (
    <button
        onClick={onClick}
        className="px-4 py-2 bg-slate-200 dark:bg-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
    >
        {children}
    </button>
);

const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages, isLoading, onSendMessage, corpusIsEmpty, prefilledQuery, onFeedback, selectedFile, onViewCitation, searchQuery, activeProject }) => {
  const [query, setQuery] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  useEffect(() => {
    if (prefilledQuery.key > 0) { // Check if a new query has been set
      setQuery(prefilledQuery.text);
      textareaRef.current?.focus();
    }
  }, [prefilledQuery]);


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSendMessage(query);
    setQuery('');
  };
  
  useEffect(() => {
    if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [query]);
  
  const getPlaceholderText = () => {
      if (!activeProject) {
        return "Create or select a project to start...";
      }
      if (corpusIsEmpty) {
          return "Upload documents to your project to begin...";
      }
      if (selectedFile) {
          return `Ask a question about "${selectedFile.name}"...`;
      }
      return "Ask a question about your documents...";
  }

  const filteredMessages = messages.filter(msg =>
    searchQuery ? msg.content.toLowerCase().includes(searchQuery.toLowerCase()) : true
  );

  return (
    <div className="flex-1 flex flex-col bg-slate-100 dark:bg-slate-900 overflow-hidden">
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          {!activeProject ? (
            <div className="text-center pt-20">
              <SparklesIcon className="mx-auto h-16 w-16 text-slate-400 dark:text-slate-500" />
              <h3 className="mt-2 text-2xl font-semibold text-slate-700 dark:text-slate-200">Welcome to ScholarSynth</h3>
              <p className="mt-1 text-slate-500 dark:text-slate-400">
                Create a project to get started with your research.
              </p>
            </div>
          ) : messages.length === 0 ? (
            <div className="text-center pt-20">
              <SparklesIcon className="mx-auto h-16 w-16 text-slate-400 dark:text-slate-500" />
              <h3 className="mt-2 text-2xl font-semibold text-slate-700 dark:text-slate-200">Start your research in "{activeProject.name}"</h3>
              <p className="mt-1 text-slate-500 dark:text-slate-400">
                {corpusIsEmpty ? 'Upload a document to ask questions about your research.' : 'Ask a question or try one of these suggestions:'}
              </p>
               {!corpusIsEmpty && (
                <div className="mt-6 flex justify-center gap-2 flex-wrap">
                  <SuggestionButton onClick={() => onSendMessage('Summarize the key themes across all documents.')}>
                    Summarize all documents
                  </SuggestionButton>
                  <SuggestionButton onClick={() => onSendMessage('What are the main arguments or findings?')}>
                    List main arguments
                  </SuggestionButton>
                  <SuggestionButton onClick={() => onSendMessage('Identify any conflicting information between the documents.')}>
                    Find conflicting info
                  </SuggestionButton>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {filteredMessages.map((msg) => (
                <Message
                  key={msg.id}
                  message={msg}
                  onFeedback={(feedback) => onFeedback(msg.id, feedback)}
                  onViewCitation={onViewCitation}
                  searchQuery={searchQuery}
                />
              ))}
            </div>
          )}
           <div ref={messagesEndRef} />
        </div>
      </div>
      <div className="p-4 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSubmit} className="relative">
            <textarea
              ref={textareaRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit(e);
                  }
              }}
              placeholder={getPlaceholderText()}
              className="w-full pl-4 pr-20 py-3 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none transition-shadow bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 max-h-48 overflow-y-auto"
              rows={1}
              disabled={isLoading || corpusIsEmpty || !activeProject}
            />
            <button
              type="submit"
              disabled={isLoading || !query.trim() || corpusIsEmpty || !activeProject}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full text-white bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors"
              aria-label="Send message"
            >
              <SendIcon className="h-5 w-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
