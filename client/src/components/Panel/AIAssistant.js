import React, { useState, useRef, useEffect } from 'react';
import { useAuth, api } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import './AIAssistant.css';

const QUICK_PROMPTS = [
  "I have dyslexia and struggle to read long paragraphs",
  "Bright screens hurt my eyes, help me reduce eye strain",
  "I have ADHD and get easily distracted on websites",
  "I have low vision, make the text much larger with high contrast",
  "I'm color blind (red-green), configure appropriate settings",
  "I have autism and animations feel overwhelming",
  "I use keyboard-only navigation, optimize for that",
  "Make everything as calm and minimal as possible",
];

const TypingIndicator = () => (
  <div className="message ai-message">
    <div className="message-avatar ai-avatar">AI</div>
    <div className="message-bubble typing">
      <span /><span /><span />
    </div>
  </div>
);

const Message = ({ msg, onApply }) => {
  const isUser = msg.role === 'user';
  const cleanText = msg.content.replace(/```json[\s\S]*?```/g, '').trim();

  return (
    <div className={`message ${isUser ? 'user-message' : 'ai-message'}`}>
      {!isUser && <div className="message-avatar ai-avatar">✺</div>}
      <div className={`message-bubble ${isUser ? 'user-bubble' : 'ai-bubble'}`}>
        <div className="message-text">{cleanText}</div>
        {msg.suggestedSettings && !isUser && (
          <div className="settings-suggestion">
            <div className="suggestion-header">
              <span>⚙</span>
              <span>{Object.keys(msg.suggestedSettings).length} settings suggested</span>
            </div>
            <div className="suggestion-chips">
              {Object.entries(msg.suggestedSettings).slice(0, 5).map(([k, v]) => (
                <div key={k} className="suggestion-chip">{k}: <span>{String(v)}</span></div>
              ))}
            </div>
            <button className="btn btn-primary suggestion-apply" onClick={() => onApply(msg.suggestedSettings)}>
              ✓ Apply these settings
            </button>
          </div>
        )}
      </div>
      {isUser && <div className="message-avatar user-avatar">You</div>}
    </div>
  );
};

export default function AIAssistant() {
  const { settings, updateSettings } = useAuth();
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: "Hi! I'm Accessify AI, powered by Claude. I'm here to help configure your perfect accessibility setup.\n\nTell me about your needs — whether you have dyslexia, ADHD, autism, visual impairments, motor challenges, or any sensory sensitivities. I'll recommend and apply the right settings for you.",
    id: 'intro'
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;

    setInput('');
    const userMsg = { role: 'user', content: msg, id: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const history = messages.slice(-6).map(m => ({ role: m.role, content: m.content }));
      const res = await api.post('/ai/chat', {
        message: msg,
        currentSettings: settings,
        conversationHistory: history
      });

      const aiMsg = {
        role: 'assistant',
        content: res.data.response,
        suggestedSettings: res.data.suggestedSettings,
        id: Date.now() + 1
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "I'm having trouble connecting right now. Please check that your ANTHROPIC_API_KEY is set in the server .env file.",
        id: Date.now() + 1
      }]);
    } finally {
      setLoading(false);
    }
  };

  const applySettings = async (s) => {
    await updateSettings(s);
    toast.success(`Applied ${Object.keys(s).length} accessibility settings!`);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const clearChat = () => {
    setMessages([messages[0]]);
    toast.success('Chat cleared');
  };

  return (
    <div className="ai-assistant animate-fadeIn">
      <div className="ai-header">
        <div>
          <h1 className="page-title">AI Accessibility Assistant</h1>
          <p className="page-subtitle">Powered by Claude — describe your needs in natural language</p>
        </div>
        <button className="btn btn-secondary" onClick={clearChat}>Clear chat</button>
      </div>

      {/* Quick prompts */}
      <div className="quick-prompts">
        <div className="section-label">Quick starts</div>
        <div className="quick-prompts-scroll">
          {QUICK_PROMPTS.map(p => (
            <button key={p} className="quick-prompt-chip" onClick={() => sendMessage(p)}>{p}</button>
          ))}
        </div>
      </div>

      {/* Chat */}
      <div className="chat-container card">
        <div className="messages-list">
          {messages.map(msg => (
            <Message key={msg.id} msg={msg} onApply={applySettings} />
          ))}
          {loading && <TypingIndicator />}
          <div ref={messagesEndRef} />
        </div>

        <div className="chat-input-area">
          <textarea
            className="chat-input"
            placeholder="Describe your accessibility needs… (e.g. 'I struggle to read small text and bright screens hurt my eyes')"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            rows={2}
            disabled={loading}
          />
          <button
            className="btn btn-primary send-btn"
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
          >
            {loading ? '⟳' : '→'}
          </button>
        </div>
        <div className="chat-hint">Press Enter to send · Shift+Enter for new line</div>
      </div>
    </div>
  );
}
