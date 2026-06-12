//Chatbot.tsx
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { BotMessageSquare, X, FileText, Search, Brain, Send } from 'lucide-react';
import ReactMarkdown from 'react-markdown';



// Define types for our messages and options
type MessageRole = 'bot' | 'user';

interface ChatMessage {
  role: MessageRole;
  content: string;
}

type OptionType = 'summary' | 'detail' | 'practice' | null;

interface ChatbotProps {
  initialMaterial?: string;
}

const Chatbot: React.FC<ChatbotProps> = ({ initialMaterial = '' }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { 
      role: 'bot', 
      content: 'Hi! Saya siap membantu Anda dengan materi pembelajaran ini. Pilih opsi bantuan atau tanyakan sesuatu tentang materi ini!' 
    }
  ]);
  const [inputText, setInputText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [studyMaterial, setStudyMaterial] = useState<string>('');
  const [currentOption, setCurrentOption] = useState<OptionType>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const chatContainerRef = useRef<HTMLDivElement | null>(null);
  
  // Set study material from props when component mounts or initialMaterial changes
  useEffect(() => {
    if (initialMaterial && initialMaterial.trim()) {
      setStudyMaterial(initialMaterial);
    }
  }, [initialMaterial]);
  
  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const toggleChatbot = () => {
    setIsOpen(!isOpen);
  };
  
  // Close chat when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isOpen && 
          event.target instanceof Element && 
          event.target.closest('.chat-container') === null && 
          event.target.closest('.chat-toggle-button') === null) {
        toggleChatbot();
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen]);

  const addMessage = (role: MessageRole, content: string) => {
    setMessages(prev => [...prev, { role, content }]);
  };

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;
    
    const userInput = inputText;
    setInputText('');
    
    // Check if we have study material available
    if (!studyMaterial || !studyMaterial.trim()) {
      addMessage('user', userInput);
      addMessage('bot', 'Maaf, saya tidak memiliki materi pembelajaran untuk topik ini. Silakan pilih modul pembelajaran terlebih dahulu.');
      return;
    }
    
    // Treat as follow-up question or request
    addMessage('user', userInput);
    setIsLoading(true);
    
    try {
      // Default to detail explanation for text questions
      const response = await fetch('/api/open-router/detail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          materi: studyMaterial,
          specificTopic: userInput 
        }),
      });
      
      const data = await response.json();
      addMessage('bot', data.explanation || 'Maaf, saya tidak bisa memproses permintaan tersebut.');
    } catch (error) {
      console.error('Error:', error);
      addMessage('bot', 'Maaf, terjadi kesalahan saat memproses permintaan Anda.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOptionClick = async (type: OptionType) => {
    if (type === null) return;
    
    setCurrentOption(type);
    
    if (!studyMaterial || !studyMaterial.trim()) {
      addMessage('bot', 'Maaf, saya tidak memiliki materi pembelajaran untuk topik ini. Silakan pilih modul pembelajaran terlebih dahulu.');
      return;
    }
    
    addMessage('user', `Bantuan ${type === 'summary' ? 'Ringkasan' : type === 'detail' ? 'Penjelasan Detail' : 'Tes Pemahaman'}`);
    setIsLoading(true);
    
    try {
      let response;
      let data;
      
      switch (type) {
        case 'summary':
          response = await fetch('/api/open-router/summary', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ materi: studyMaterial }),
          });
          data = await response.json();
          addMessage('bot', data.summary || 'Maaf, saya tidak bisa memproses ringkasan.');
          break;
          
        case 'detail':
          response = await fetch('/api/open-router/detail', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ materi: studyMaterial }),
          });
          data = await response.json();
          addMessage('bot', data.explanation || 'Maaf, saya tidak bisa memproses penjelasan detail.');
          break;
          
        case 'practice':
          response = await fetch('/api/open-router/practice', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ materi: studyMaterial }),
          });
          data = await response.json();
          addMessage('bot', data.questions || 'Maaf, saya tidak bisa membuat soal tes pemahaman.');
          break;
          
        default:
          break;
      }
    } catch (error) {
      console.error('Error:', error);
      addMessage('bot', 'Maaf, terjadi kesalahan saat memproses permintaan Anda.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="fixed bottom-10 right-4 lg:right-14 z-50 font-sans antialiased">
      {/* Chatbot toggle button */}
      <button
        onClick={toggleChatbot}
        className="chat-toggle-button relative bg-[#406A61] rounded-full w-16 h-16 flex items-center justify-center shadow-lg transition-all duration-200 transform hover:scale-115"
        aria-label="Open study assistant"
      >
        <BotMessageSquare size={28} className="text-white" />
      </button>

      {/* Chat window */}
      {isOpen && (
        <div className="fixed bottom-30 right-4 lg:right-14 z-50">
          {/* Chat container */}
          <div className="chat-container bg-white w-96 rounded-lg shadow-lg overflow-hidden flex flex-col transform transition-all duration-300 max-h-full">
            {/* Header */}
            <div className="bg-[#406A61] px-4 py-3 flex justify-between items-center shadow-md">
              <div className="flex items-center gap-3">
                <div className="bg-white rounded-full w-10 h-10 flex items-center justify-center">
                  <BotMessageSquare size={20} className="text-teal-600" />
                </div>
                <div>
                  <h3 className="text-white text-[16px] font-bold">Study Assistant</h3>
                  <div className="flex items-center">
                    <span className="w-2 h-2 bg-green-400 rounded-full mr-1.5"></span>
                    <span className="text-[12px] text-white opacity-90">Online</span>
                  </div>
                </div>
              </div>
              <button
                onClick={toggleChatbot}
                className="text-white hover:bg-teal-500 hover:bg-opacity-20 rounded-full p-1.5 transition-colors"
              >
                <X size={25} />
              </button>
            </div>

            {/* Content area */}
            <div 
              ref={chatContainerRef}
              className="flex-grow overflow-y-auto p-4 pb-2 bg-gray-50 min-h-[300px] max-h-[450px]"
            >
              {messages.map((msg, index) => (
                <div key={index} className={`mb-4 flex items-start ${msg.role === 'user' ? 'justify-end' : ''}`}>
                  {msg.role === 'bot' && (
                    <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                      <BotMessageSquare size={16} className="text-teal-600" />
                    </div>
                  )}
                  <div  
                    className={`${
                      msg.role === 'user' 
                        ? 'bg-teal-600 text-white rounded-2xl py-3 px-4 max-w-[80%]' 
                        : 'bg-white border border-teal-100 rounded-2xl py-3 px-4 max-w-[80%]'
                    }`}
                  >
                <ReactMarkdown
                  components={{
                    p: ({ node, children }) => (
                      <p className={`${msg.role === 'user' ? 'text-white' : 'text-gray-700'} text-[15px] font-normal whitespace-pre-wrap`}>
                        {children}
                      </p>
                    ),
                  }}
                >
                  {msg.content}
                </ReactMarkdown>
                  </div >
                </div>
              ))}
              {isLoading && (
                <div className="mb-4 flex items-start">
                  <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                    <BotMessageSquare size={16} className="text-teal-600" />
                  </div>
                  <div className="bg-white border border-teal-100 rounded-2xl py-3 px-4">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-teal-600 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                      <div className="w-2 h-2 bg-teal-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      <div className="w-2 h-2 bg-teal-600 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input area */}
            <div className="border-t p-3">
              <div className="flex items-center bg-gray-100 rounded-full px-4 py-2">
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Tanyakan sesuatu tentang materi ini..."
                  className="flex-grow bg-transparent outline-none text-[15px] resize-none max-h-20 min-h-[32px] py-1"
                  rows={1}
                ></textarea>
                <button 
                  onClick={handleSendMessage}
                  disabled={isLoading || !inputText.trim()}
                  className={`ml-2 rounded-full p-2 ${
                    isLoading || !inputText.trim() ? 'bg-gray-300 cursor-not-allowed' : 'bg-teal-600 hover:bg-teal-700'
                  }`}
                >
                  <Send size={18} className="text-white" />
                </button>
              </div>
            </div>

            {/* Options */}
            <div className="p-4 space-y-2 border-t">
              <button
                onClick={() => handleOptionClick('summary')}
                className={`w-full py-2.5 px-4 rounded-xl flex items-center gap-3 transition-all duration-300 
                  ${currentOption === 'summary' 
                    ? 'bg-teal-100 border-teal-500 text-teal-700' 
                    : 'bg-white hover:bg-teal-50 hover:border-teal-500 text-gray-700 border border-gray-300'
                  }`}
                disabled={isLoading}
              >
                <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center">
                  <FileText size={16} className="text-teal-600" />
                </div>
                <span className="font-medium text-[14px]">Ringkas Materi</span>
              </button>

              <button
                onClick={() => handleOptionClick('detail')}
                className={`w-full py-2.5 px-4 rounded-xl flex items-center gap-3 transition-all duration-300 
                  ${currentOption === 'detail' 
                    ? 'bg-teal-100 border-teal-500 text-teal-700' 
                    : 'bg-white hover:bg-teal-50 hover:border-teal-500 text-gray-700 border border-gray-300'
                  }`}
                disabled={isLoading}
              >
                <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center">
                  <Search size={16} className="text-teal-600" />
                </div>
                <span className="font-medium text-[14px]">Penjelasan Lebih Lanjut</span>
              </button>

              <button
                onClick={() => handleOptionClick('practice')}
                className={`w-full py-2.5 px-4 rounded-xl flex items-center gap-3 transition-all duration-300 
                  ${currentOption === 'practice' 
                    ? 'bg-teal-100 border-teal-500 text-teal-700' 
                    : 'bg-white hover:bg-teal-50 hover:border-teal-500 text-gray-700 border border-gray-300'
                  }`}
                disabled={isLoading}
              >
                <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center">
                  <Brain size={16} className="text-teal-600" />
                </div>
                <span className="font-medium text-[14px]">Tes Pemahaman</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chatbot;