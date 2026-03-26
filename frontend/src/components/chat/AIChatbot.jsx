import { useState, useEffect, useRef } from 'react';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { FiSend, FiMessageCircle, FiX, FiRefreshCw } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

const AIChatbot = () => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{
        type: 'ai',
        message: user
          ? `Hello ${user.name}! 👋 I'm **SmartTutor AI**, your personal learning assistant powered by **Google Gemini**.\n\nAsk me anything about:\n• 📚 Your courses & lessons\n• 🧠 Concepts & doubts\n• 📝 Quiz preparation\n• 💡 Any topic you want to learn!\n\nJust type your question below!`
          : `Hello! 👋 I'm **SmartTutor AI**.\n\nPlease log in or create an account to get personalized learning help from me!`
      }]);

      // Load chat history if logged in
      if (user) {
        loadHistory();
      }
    }
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [open]);

  const loadHistory = async () => {
    try {
      const { data } = await API.get('/chat/history', { params: { channel: 'ai_chat', limit: 20 } });
      if (data.data && data.data.length > 0) {
        const historyMsgs = data.data.map(m => ({
          type: m.type,
          message: m.message,
          time: new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }));
        setMessages(prev => {
          // Keep the welcome message, append history
          const welcome = prev.length > 0 ? [prev[0]] : [];
          return [...welcome, ...historyMsgs];
        });
      }
    } catch {
      // History loading is best-effort
    }
  };

  const send = async () => {
    if (!input.trim() || loading) return;
    const msg = input.trim();
    setInput('');
    setError(null);
    setMessages(prev => [...prev, { type: 'user', message: msg, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    setLoading(true);

    if (!user) {
      setMessages(prev => [...prev, { type: 'ai', message: '🔒 Please **log in first** to use the AI assistant.\n\nClick "Get Started" in the header to create an account!' }]);
      setLoading(false);
      return;
    }

    try {
      const { data } = await API.post('/chat/ai', { message: msg, context: {} });
      if (data.success && data.data?.reply) {
        setMessages(prev => [...prev, {
          type: 'ai',
          message: data.data.reply,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (err) {
      const serverMsg = err.response?.data?.message;
      const errorMsg = serverMsg || '❌ Sorry, I encountered an error. Please try again in a moment.';
      setError(errorMsg);
      setMessages(prev => [...prev, {
        type: 'ai',
        message: errorMsg,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }
    setLoading(false);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  /** Simple markdown-like rendering for bold, bullet points, and code */
  const renderMessage = (text) => {
    if (!text) return '';
    // Process line by line
    const lines = text.split('\n');
    return lines.map((line, i) => {
      // Bold: **text**
      let processed = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      // Inline code: `text`
      processed = processed.replace(/`([^`]+)`/g, '<code style="background:rgba(99,102,241,0.15);padding:2px 6px;border-radius:4px;font-size:13px">$1</code>');
      // Bullet points
      if (processed.startsWith('• ') || processed.startsWith('- ')) {
        processed = `<span style="display:block;padding-left:12px">${processed}</span>`;
      }
      return <span key={i} dangerouslySetInnerHTML={{ __html: processed + (i < lines.length - 1 ? '<br/>' : '') }} />;
    });
  };

  const clearChat = () => {
    setMessages([{
      type: 'ai',
      message: `Chat cleared! 🧹\n\nHow can I help you today?`
    }]);
    setError(null);
  };

  return (
    <>
      {/* Floating action button */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-8 right-8 w-16 h-16 rounded-full gradient-primary flex items-center justify-center z-50 hover:scale-110 transition-all duration-300"
        style={{ boxShadow: '0 8px 30px rgba(99, 102, 241, 0.4)', animation: open ? 'none' : 'pulse-glow 2s infinite' }}
        aria-label="Toggle AI Chatbot"
        id="ai-chatbot-toggle"
      >
        {open ? <FiX size={28} color="#fff" /> : <FiMessageCircle size={28} color="#fff" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="fixed bottom-28 right-8 w-[420px] max-w-[calc(100vw-3rem)] z-50"
            style={{
              height: '580px',
              borderRadius: '24px',
              overflow: 'hidden',
              boxShadow: '0 25px 70px rgba(0, 0, 0, 0.25)',
              border: '1px solid var(--border-color)',
              display: 'flex',
              flexDirection: 'column',
              background: 'var(--bg-card)'
            }}
          >
            {/* Header */}
            <div className="gradient-primary px-5 py-4 flex items-center gap-4" style={{ flexShrink: 0 }}>
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-2xl">🤖</div>
              <div className="flex-1">
                <h3 className="font-bold text-lg text-white">SmartTutor AI</h3>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                  <p className="text-sm text-white/70">Powered by Google Gemini</p>
                </div>
              </div>
              <button onClick={clearChat} className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center hover:bg-white/25 transition-colors mr-1" aria-label="Clear chat" title="Clear chat">
                <FiRefreshCw size={16} color="#fff" />
              </button>
              <button onClick={() => setOpen(false)} className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center hover:bg-white/25 transition-colors" aria-label="Close chatbot">
                <FiX size={18} color="#fff" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4" style={{ background: 'var(--bg-secondary)' }}>
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {m.type === 'ai' && (
                    <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-white text-xs mr-2 mt-1 shrink-0">🤖</div>
                  )}
                  <div className="flex flex-col max-w-[80%]">
                    <div
                      className={`px-4 py-3 text-[15px] leading-relaxed ${
                        m.type === 'user'
                          ? 'gradient-primary text-white rounded-2xl rounded-br-md'
                          : 'rounded-2xl rounded-bl-md'
                      }`}
                      style={m.type === 'ai' ? {
                        background: 'var(--bg-card)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-color)',
                      } : {}}
                    >
                      {m.type === 'ai' ? renderMessage(m.message) : m.message}
                    </div>
                    {m.time && (
                      <span className={`text-[10px] mt-1 text-[var(--text-muted)] ${m.type === 'user' ? 'text-right' : 'text-left'}`}>
                        {m.time}
                      </span>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-white text-xs mr-2 shrink-0">🤖</div>
                  <div className="px-5 py-3 rounded-2xl rounded-bl-md" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)' }}>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[var(--text-muted)] mr-2">Thinking</span>
                      <span className="w-2.5 h-2.5 rounded-full animate-bounce" style={{ background: '#6366f1', animationDelay: '0ms' }}></span>
                      <span className="w-2.5 h-2.5 rounded-full animate-bounce" style={{ background: '#6366f1', animationDelay: '150ms' }}></span>
                      <span className="w-2.5 h-2.5 rounded-full animate-bounce" style={{ background: '#6366f1', animationDelay: '300ms' }}></span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Input */}
            <div className="px-4 py-3" style={{ borderTop: '1px solid var(--border-color)', background: 'var(--bg-card)', flexShrink: 0 }}>
              <div className="flex gap-3">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && send()}
                  placeholder={loading ? 'AI is thinking...' : 'Ask me anything...'}
                  className="input-field flex-1 !py-3 !rounded-full !text-base"
                  disabled={loading}
                  aria-label="Type your message"
                  id="ai-chatbot-input"
                />
                <button
                  onClick={send}
                  disabled={!input.trim() || loading}
                  className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center disabled:opacity-40 transition-all hover:scale-105 shrink-0"
                  style={{ boxShadow: '0 4px 15px rgba(99, 102, 241, 0.3)' }}
                  aria-label="Send message"
                >
                  <FiSend size={18} color="#fff" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIChatbot;
