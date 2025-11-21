import React, { useState, useEffect, useRef } from 'react';
import { createTravelChatSession } from '../services/geminiService';
import { SparklesIcon } from './icons/SparklesIcon';
import { useLanguage } from '../LanguageContext';
import { Chat, GenerateContentResponse } from '@google/genai';

interface TextSuggestionProps {
  language: string;
}

interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  isStreaming?: boolean;
  groundingChunks?: GroundingChunk[];
}

const TextSuggestion: React.FC<TextSuggestionProps> = ({ language }) => {
  const { t } = useLanguage();
  const [input, setInput] = useState<string>('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  // Persist the chat session across renders
  const chatSessionRef = useRef<Chat | null>(null);
  // Auto-scroll ref
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize or Re-initialize chat when language changes
  useEffect(() => {
    chatSessionRef.current = createTravelChatSession(language);
    setMessages([{
      id: 'welcome',
      role: 'model',
      text: t('textSuggestionWelcome')
    }]);
  }, [language, t]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessageToGemini = async (messageText: string) => {
    if (!messageText.trim() || isLoading || !chatSessionRef.current) return;

    setError(null);
    setIsLoading(true);

    // 1. Add User Message
    const userMsgId = Date.now().toString();
    setMessages(prev => [...prev, { id: userMsgId, role: 'user', text: messageText }]);

    // 2. Add Placeholder Model Message
    const modelMsgId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, { id: modelMsgId, role: 'model', text: '', isStreaming: true }]);

    try {
      const resultStream = await chatSessionRef.current.sendMessageStream({ message: messageText });
      
      let fullText = '';
      let collectedChunks: GroundingChunk[] = [];
      
      for await (const chunk of resultStream) {
        const c = chunk as GenerateContentResponse;
        const chunkText = c.text || '';
        fullText += chunkText;

        // Collect grounding chunks if available (Search results)
        if (c.candidates?.[0]?.groundingMetadata?.groundingChunks) {
           const chunks = c.candidates[0].groundingMetadata.groundingChunks as GroundingChunk[];
           // Simple de-duplication based on URI
           chunks.forEach(newChunk => {
             if (newChunk.web && !collectedChunks.some(existing => existing.web?.uri === newChunk.web?.uri)) {
               collectedChunks.push(newChunk);
             }
           });
        }
        
        setMessages(prev => {
          const newMessages = [...prev];
          const lastMsgIndex = newMessages.findIndex(m => m.id === modelMsgId);
          if (lastMsgIndex !== -1) {
            newMessages[lastMsgIndex] = {
              ...newMessages[lastMsgIndex],
              text: fullText,
              groundingChunks: collectedChunks.length > 0 ? collectedChunks : undefined
            };
          }
          return newMessages;
        });
      }

      setMessages(prev => {
        const newMessages = [...prev];
        const lastMsgIndex = newMessages.findIndex(m => m.id === modelMsgId);
        if (lastMsgIndex !== -1) {
          newMessages[lastMsgIndex] = { ...newMessages[lastMsgIndex], isStreaming: false };
        }
        return newMessages;
      });

    } catch (err) {
      console.error(err);
      setError(t('textSuggestionApiError'));
      setMessages(prev => prev.filter(m => !(m.id === modelMsgId && m.text === '')));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const textToSend = input;
    setInput('');
    await sendMessageToGemini(textToSend);
  };

  const quickActions = [
    { id: 'safety', label: t('actionSafety'), prompt: t('promptSafety') },
    { id: 'itinerary', label: t('actionItinerary'), prompt: t('promptItinerary') },
    { id: 'budget', label: t('actionBudget'), prompt: t('promptBudget') },
    { id: 'packing', label: t('actionPacking'), prompt: t('promptPacking') },
  ];

  const handleQuickAction = (prompt: string) => {
    if (isLoading) return;
    sendMessageToGemini(prompt);
  };

  return (
    <div className="flex flex-col h-[600px]">
      <div className="mb-4 border-b border-gray-100 pb-4">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <SparklesIcon /> 
          {t('textSuggestionTitle')}
        </h2>
        <p className="text-gray-500 text-sm mt-1">{t('textSuggestionDescription')}</p>
      </div>

      {/* Chat History Area */}
      <div className="flex-1 overflow-y-auto p-4 bg-gray-50 border border-gray-200 rounded-xl mb-4 space-y-6 shadow-inner custom-scrollbar">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[90%] md:max-w-[80%] rounded-2xl px-5 py-4 shadow-sm text-sm md:text-base leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-brand-primary text-white rounded-br-none'
                  : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none'
              }`}
            >
               {msg.role === 'model' ? (
                 <div className="whitespace-pre-wrap font-normal">
                   {msg.text === '' && msg.isStreaming ? (
                      <div className="flex space-x-1 h-6 items-center">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                      </div>
                   ) : (
                     <span dangerouslySetInnerHTML={{ 
                       __html: msg.text
                        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold
                        .replace(/### (.*?)\n/g, '<h3 class="text-lg font-bold mt-2 mb-1 text-brand-primary">$1</h3>') // Headers
                     }} />
                   )}
                 </div>
               ) : (
                 msg.text
               )}
            </div>

            {/* Grounding Sources Display */}
            {msg.role === 'model' && msg.groundingChunks && msg.groundingChunks.length > 0 && (
              <div className="mt-2 max-w-[90%] md:max-w-[80%] flex flex-wrap gap-2">
                <span className="text-xs text-gray-500 font-semibold w-full">Sources:</span>
                {msg.groundingChunks.map((chunk, idx) => (
                  chunk.web && (
                    <a 
                      key={idx}
                      href={chunk.web.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs bg-white border border-gray-200 text-brand-primary px-2 py-1 rounded-md hover:bg-brand-light transition-colors truncate max-w-[200px]"
                    >
                      {chunk.web.title || new URL(chunk.web.uri).hostname}
                    </a>
                  )
                ))}
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Actions Chips */}
      <div className="mb-3 flex gap-2 overflow-x-auto pb-2 scrollbar-hide px-1">
        {quickActions.map(action => (
          <button
            key={action.id}
            onClick={() => handleQuickAction(action.prompt)}
            disabled={isLoading}
            className={`
              whitespace-nowrap px-3 py-1.5 rounded-full text-xs md:text-sm font-medium border transition-all duration-200
              ${isLoading 
                ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed' 
                : 'bg-white text-brand-primary border-brand-primary/30 hover:bg-brand-primary hover:text-white shadow-sm hover:shadow-md'
              }
            `}
          >
            {action.label}
          </button>
        ))}
      </div>

      {/* Input Area */}
      <div className="relative mt-auto">
        {error && (
          <div className="absolute -top-14 left-0 right-0 bg-red-100 text-red-600 text-sm px-4 py-2 rounded-lg mb-2 border border-red-200 shadow-sm animate-fade-in-up">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="relative flex gap-3 items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('textSuggestionPlaceholder')}
            className="flex-1 p-4 pr-12 border border-gray-300 rounded-full focus:ring-2 focus:ring-brand-secondary focus:border-transparent transition-all shadow-sm bg-white text-gray-900 placeholder-gray-400 disabled:bg-gray-50 disabled:text-gray-400"
            disabled={isLoading}
            autoFocus
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className={`
              absolute right-2 top-2 bottom-2 w-10 h-10 flex items-center justify-center rounded-full text-white transition-all duration-200
              ${!input.trim() || isLoading ? 'bg-gray-300 cursor-not-allowed' : 'bg-brand-primary hover:bg-brand-secondary shadow-md hover:shadow-lg transform hover:scale-105'}
            `}
            title={t('textSuggestionButton')}
          >
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-0.5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
};

export default TextSuggestion;