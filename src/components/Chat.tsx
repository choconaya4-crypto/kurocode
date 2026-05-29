import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { sendChatMessage, availableModels, Message } from '../lib/api';
import {
  Bot,
  Send,
  User,
  LogOut,
  Loader2,
  ChevronDown,
  Sparkles,
  MessageSquare,
  Check,
  Menu,
  X
} from 'lucide-react';

export default function Chat() {
  const { user, signOut } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState(availableModels[0]);
  const [showModelSelect, setShowModelSelect] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: Message = { role: 'user', content: input.trim() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    const response = await sendChatMessage(newMessages, selectedModel.id);

    if (response.response) {
      setMessages([...newMessages, { role: 'assistant', content: response.response }]);
    } else if (response.error) {
      setMessages([
        ...newMessages,
        { role: 'assistant', content: `Error: ${response.error}` }
      ]);
    }

    setLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  return (
    <div className="h-screen bg-slate-900 flex overflow-hidden">
      {/* Sidebar */}
      <div className={`${showSidebar ? 'translate-x-0' : '-translate-x-full'} w-72 bg-slate-800/50 backdrop-blur-xl border-r border-slate-700/50 flex flex-col transition-transform duration-300 fixed lg:relative h-full z-50`}>
        <div className="p-4 border-b border-slate-700/50">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-500 flex items-center justify-center shadow-lg shadow-cyan-500/30">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-white">KuroCode</h1>
              <p className="text-xs text-slate-400">AI Assistant</p>
            </div>
          </div>
          <button
            onClick={clearChat}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-slate-700/50 hover:bg-slate-700 text-slate-300 transition-all duration-300"
          >
            <MessageSquare className="w-4 h-4" />
            <span className="text-sm">Chat Baru</span>
          </button>
        </div>

        {/* Model Selection in Sidebar */}
        <div className="p-4 border-b border-slate-700/50">
          <label className="text-xs font-medium text-slate-400 mb-2 block">Model AI</label>
          <div className="relative">
            <button
              onClick={() => setShowModelSelect(!showModelSelect)}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-slate-700/50 hover:bg-slate-700 text-slate-200 text-sm transition-all duration-300"
            >
              <span className="flex items-center gap-2">
                <span>{selectedModel.icon}</span>
                <span>{selectedModel.name}</span>
              </span>
              <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${showModelSelect ? 'rotate-180' : ''}`} />
            </button>

            {showModelSelect && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-slate-800 border border-slate-700 rounded-xl shadow-xl overflow-hidden z-10">
                {availableModels.map((model) => (
                  <button
                    key={model.id}
                    onClick={() => {
                      setSelectedModel(model);
                      setShowModelSelect(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-slate-700/50 text-slate-300 text-sm transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <span>{model.icon}</span>
                      <span>{model.name}</span>
                    </span>
                    {selectedModel.id === model.id && <Check className="w-4 h-4 text-cyan-400" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* User Info */}
        <div className="mt-auto p-4 border-t border-slate-700/50">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-teal-500 flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={signOut}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-all duration-300"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm">Keluar</span>
          </button>
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      {showSidebar && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setShowSidebar(false)}
        />
      )}

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col ml-0">
        {/* Header */}
        <div className="h-16 bg-slate-800/30 backdrop-blur-xl border-b border-slate-700/50 flex items-center justify-between px-4">
          <button
            onClick={() => setShowSidebar(!showSidebar)}
            className="lg:hidden p-2 rounded-xl hover:bg-slate-700/50 text-slate-400 transition-colors"
          >
            {showSidebar ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            <span className="text-slate-200 font-medium">KuroCode Chat</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-400 hidden sm:block pr-3">
              {selectedModel.icon} {selectedModel.name}
            </span>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && !loading && (
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-500 to-teal-500 flex items-center justify-center shadow-lg shadow-cyan-500/30 mb-6 animate-pulse">
                <Bot className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Halo! Aku KuroCode</h2>
              <p className="text-slate-400 max-w-md mb-8">
                Aku siap membantu kamu dengan coding, design, dan apapun yang kamu butuhkan!
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl w-full">
                {[
                  'Bantu aku buat React component',
                  'Bagaimana cara deploy ke Vercel?',
                  'Jelaskan tentang TypeScript',
                  'Review kode aku'
                ].map((prompt, index) => (
                  <button
                    key={index}
                    onClick={() => setInput(prompt)}
                    className="px-4 py-3 bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 hover:border-cyan-500/50 rounded-xl text-left text-slate-300 hover:text-white text-sm transition-all duration-300"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {message.role === 'assistant' && (
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-cyan-500/30">
                  <Bot className="w-5 h-5 text-white" />
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                  message.role === 'user'
                    ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-white shadow-lg shadow-cyan-500/30'
                    : 'bg-slate-800/70 backdrop-blur text-slate-200 border border-slate-700/50'
                }`}
              >
                <p className="whitespace-pre-wrap">{message.content}</p>
              </div>
              {message.role === 'user' && (
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center flex-shrink-0">
                  <User className="w-5 h-5 text-white" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-cyan-500/30 animate-pulse">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div className="bg-slate-800/70 backdrop-blur border border-slate-700/50 rounded-2xl px-4 py-3 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                <span className="text-slate-400 text-sm">Mengetik...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="bg-slate-800/30 backdrop-blur-xl border-t border-slate-700/50 p-4">
          <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
            <div className="relative">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ketik pesan ke KuroCode..."
                rows={1}
                className="w-full px-4 py-3 pr-14 bg-slate-900/50 border border-slate-700 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 resize-none transition-all duration-300"
                style={{ minHeight: '48px', maxHeight: '200px' }}
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-600 hover:to-teal-600 text-white flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg shadow-cyan-500/30"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </button>
            </div>
            <p className="text-center text-slate-500 text-xs mt-2">
              Tekan Enter untuk mengirim, Shift + Enter untuk baris baru
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
