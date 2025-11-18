
import React from 'react';
import type { ChatMessage, Citation } from '../types';
import { UserIcon, BrainCircuitIcon, CitationIcon, ThumbsUpIcon, ThumbsDownIcon } from './Icons';

interface MessageProps {
  message: ChatMessage;
  onFeedback?: (feedback: 'up' | 'down') => void;
  onViewCitation?: (citation: Citation) => void;
  searchQuery?: string;
}

const LoadingDots: React.FC = () => (
  <div className="flex items-center space-x-1 p-2">
    <div className="h-2 w-2 bg-slate-400 dark:bg-slate-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
    <div className="h-2 w-2 bg-slate-400 dark:bg-slate-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
    <div className="h-2 w-2 bg-slate-400 dark:bg-slate-500 rounded-full animate-bounce"></div>
  </div>
);

const highlightMatches = (text: string, query: string) => {
    if (!query) return <>{text}</>;
    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return (
        <>
            {parts.map((part, i) =>
                part.toLowerCase() === query.toLowerCase() ? (
                    <mark key={i} className="bg-yellow-200 dark:bg-yellow-500/50 rounded-sm px-0.5">
                        {part}
                    </mark>
                ) : (
                    part
                )
            )}
        </>
    );
};

const formatContentWithCitations = (
    content: string,
    citations: Citation[],
    onViewCitation?: (citation: Citation) => void,
    searchQuery?: string
) => {
  const parts = content.split(/(\[\d+\])/g);

  return parts.map((part, index) => {
    const match = part.match(/\[(\d+)\]/);
    if (match) {
      const citationNumber = parseInt(match[1], 10);
      const citation = citations[citationNumber - 1];
      if (citation) {
        return (
          <sup key={index}>
            <button
              onClick={() => onViewCitation?.(citation)}
              className="inline-block font-bold bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full w-5 h-5 text-center leading-5 mx-0.5 transition-all hover:bg-blue-600 hover:text-white dark:hover:bg-blue-400 dark:hover:text-slate-900 ring-1 ring-blue-200 dark:ring-blue-800 hover:ring-blue-600"
              title={`View citation from ${citation.documentName}`}
            >
              {citationNumber}
            </button>
          </sup>
        );
      }
    }
    return highlightMatches(part, searchQuery || '');
  });
};


const Citations: React.FC<{ citations: Citation[], onViewCitation?: (citation: Citation) => void }> = ({ citations, onViewCitation }) => (
    <div className="mt-4 border-t border-slate-200 dark:border-slate-700 pt-4">
        <h4 className="text-sm font-semibold mb-2 text-slate-600 dark:text-slate-300 flex items-center">
            <CitationIcon className="h-4 w-4 mr-2" />
            References
        </h4>
        <div className="space-y-2">
            {citations.map((citation, index) => {
                const citationNumber = index + 1;
                return (
                    <div 
                        key={index}
                        id={`citation-${citationNumber}`} 
                        className="p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-sm transition-all hover:border-blue-300 dark:hover:border-blue-600 hover:bg-blue-50 dark:hover:bg-slate-700/50 group"
                    >
                        <p className="text-slate-600 dark:text-slate-400 italic">"{citation.text}"</p>
                        <button
                          onClick={() => onViewCitation?.(citation)}
                          className="block text-right w-full text-xs text-blue-600 dark:text-blue-400 font-medium mt-1 group-hover:underline"
                          title={`View source: ${citation.documentName}`}
                        >
                            - {citation.documentName}, p. {citation.pageNumber}
                        </button>
                    </div>
                )
            })}
        </div>
    </div>
);

const Message: React.FC<MessageProps> = ({ message, onFeedback, onViewCitation, searchQuery }) => {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div className="flex items-start gap-3 justify-end">
        <div className="bg-blue-600 text-white p-3 rounded-lg rounded-br-none max-w-2xl shadow-md">
          <div className="whitespace-pre-wrap">{highlightMatches(message.content, searchQuery || '')}</div>
        </div>
        <div className="flex-shrink-0 h-10 w-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
          <UserIcon className="h-6 w-6 text-slate-500 dark:text-slate-400" />
        </div>
      </div>
    );
  }

  const isUpvoted = message.feedback === 'up';
  const isDownvoted = message.feedback === 'down';

  return (
    <div className="flex items-start gap-3">
      <div className="flex-shrink-0 h-10 w-10 rounded-full bg-blue-100 dark:bg-slate-700 flex items-center justify-center border-2 border-blue-200 dark:border-slate-600">
        <BrainCircuitIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
      </div>
      <div className="bg-white dark:bg-slate-800 p-4 rounded-lg rounded-bl-none border border-slate-200 dark:border-slate-700 shadow-sm max-w-2xl">
        {message.isLoading && !message.content ? (
            <LoadingDots />
        ) : (
          <>
            <div className={`prose prose-sm max-w-none text-slate-800 dark:text-slate-200 ${message.isError ? '!text-red-600 dark:!text-red-400' : ''}`}>
                <div className="whitespace-pre-wrap">
                  {message.citations && message.citations.length > 0
                    ? formatContentWithCitations(message.content, message.citations, onViewCitation, searchQuery)
                    : highlightMatches(message.content, searchQuery || '')}
                  {message.isLoading && <span className="inline-block w-2.5 h-4 bg-slate-600 dark:bg-slate-400 ml-1 animate-pulse" />}
                </div>
                {message.citations && message.citations.length > 0 && (
                    <Citations citations={message.citations} onViewCitation={onViewCitation} />
                )}
            </div>
            {!message.isError && !message.isLoading && onFeedback && (
              <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-700 flex items-center gap-2">
                <button
                  onClick={() => onFeedback('up')}
                  className={`p-1 rounded-full transition-colors ${
                      isUpvoted ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-600 dark:hover:text-slate-300'
                  }`}
                  aria-label="Good response"
                >
                  <ThumbsUpIcon className="h-4 w-4" />
                </button>
                 <button
                  onClick={() => onFeedback('down')}
                  className={`p-1 rounded-full transition-colors ${
                      isDownvoted ? 'bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400' : 'text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-600 dark:hover:text-slate-300'
                  }`}
                  aria-label="Bad response"
                >
                  <ThumbsDownIcon className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Message;
