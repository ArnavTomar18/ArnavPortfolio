import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Minimize2, Maximize2, Send,
  Mic, MicOff, Volume2, VolumeX, MessageCircle
} from 'lucide-react';

import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import { sendMessage } from '../services/api';

const SESSION_KEY = 'arnav_portfolio_session_id';

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

const SUGGESTIONS = [
  "Why should I hire Arnav?",
  "What's his tech stack?",
  "Explain the Sentiment Intelligence Engine",
  "What's his experience?",
];

// randomUUID needs a secure context, so fall back on plain http
const newId = () => crypto.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2);

// storage can be blocked by the browser; the chat still works without it
function getOrCreateSession() {
  let sid;
  try { sid = sessionStorage.getItem(SESSION_KEY); } catch {}
  if (!sid) {
    sid = newId().replace(/-/g, '').slice(0, 32);
    try { sessionStorage.setItem(SESSION_KEY, sid); } catch {}
  }
  return sid;
}

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  response: {
    type: 'text',
    content:
      "I'm Arnav's AI portfolio assistant. I can help you explore his projects, technical skills, education, and experience.",
  },
  timestamp: Date.now(),
};

export default function ChatWindow() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sessionId, setSessionId] = useState(getOrCreateSession);
  const [isMinimized, setIsMinimized] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);

  // ---------------- SCROLL ----------------
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'auto' });
  }, [messages, loading]);

  // ---------------- FOCUS ----------------
  useEffect(() => {
    if (isOpen && !isMinimized) inputRef.current?.focus();
  }, [isOpen, isMinimized]);

  // ---------------- SPEECH RECOGNITION ----------------
  useEffect(() => {
    if (!SpeechRecognition) return;

    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.lang = 'en-US';

    recognitionRef.current.onresult = (e) => {
      setInput(e.results[0][0].transcript);
      setIsListening(false);
    };

    recognitionRef.current.onend = () => setIsListening(false);
    recognitionRef.current.onerror = () => setIsListening(false);
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }

    setIsListening(!isListening);
  };

  // ---------------- SPEAK ----------------
  const speakText = useCallback((text) => {
    if (!voiceEnabled || !window.speechSynthesis) return;

    window.speechSynthesis.cancel();

    const utter = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utter);
  }, [voiceEnabled]);

  // stop speech when voice is turned off or the chat is closed
  useEffect(() => {
    if (voiceEnabled && isOpen) return;
    window.speechSynthesis?.cancel();
  }, [voiceEnabled, isOpen]);

  // ---------------- INPUT AUTO RESIZE ----------------
  const handleInput = (e) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = e.target.scrollHeight + 'px';
  };

  // ---------------- SEND ----------------
  const lastRef = useRef('');
  const clearChat = () => {
    try { sessionStorage.removeItem(SESSION_KEY); } catch {}
    setSessionId(getOrCreateSession());
    setMessages([WELCOME_MESSAGE]); setError(null); setShowSuggestions(true);
  };

  const handleSend = useCallback(async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    lastRef.current = msg;

    setInput('');
    setError(null);
    setShowSuggestions(false);

    const userMessage = {
      id: newId(),
      role: 'user',
      response: { type: 'text', content: msg },
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    try {
      const data = await sendMessage(msg, sessionId);

      const aiMessage = {
        id: newId(),
        role: 'assistant',
        response: data.response,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, aiMessage]);

      if (data.response.type === 'text') {
        speakText(data.response.content);
      }

    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }, [input, loading, sessionId, speakText]);

  // ---------------- ENTER KEY ----------------
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* BUTTON */}
      <button
        className="chat-button"
        aria-label={isOpen ? 'Close chat' : 'Open chat'}
        aria-expanded={isOpen}
        onClick={() => {
          setIsOpen(!isOpen);
          setIsMinimized(false);
        }}
      >
        <MessageCircle size={26} color="white" />
      </button>

      {/* CHAT */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className={`chat-container ${isMinimized ? 'minimized' : ''}`}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* HEADER */}
            <div className="chat-header">
              <span>Arnav's AI</span>

              <div>
                <button aria-label="Read replies aloud" aria-pressed={voiceEnabled} onClick={() => setVoiceEnabled(!voiceEnabled)}>
                  {voiceEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
                </button>

                <button aria-label={isMinimized ? 'Expand chat' : 'Minimize chat'} onClick={() => setIsMinimized(!isMinimized)}>
                  {isMinimized ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
                </button>

                <button onClick={clearChat} disabled={loading}>Clear</button>

                <button aria-label="Close chat" onClick={() => setIsOpen(false)}>
                  <X size={16} />
                </button>
              </div>
            </div>

            {!isMinimized && (
              <>
                {/* MESSAGES */}
                <div className="chat-messages">
                  {messages.map((msg) => (
                    <MessageBubble key={msg.id} message={msg} />
                  ))}

                  {loading && <TypingIndicator />}

                  {showSuggestions && messages.length <= 1 && (
                    <div className="suggestions">
                      {SUGGESTIONS.map((s) => (
                        <button key={s} onClick={() => handleSend(s)}>
                          {s}
                        </button>
                      ))}
                    </div>
                  )}

                  {error && <div className="error-banner" role="alert">{error} <button onClick={() => { setMessages((m) => m.slice(0, m.map((x) => x.role).lastIndexOf('user'))); handleSend(lastRef.current); }}>Retry</button></div>}

                  <div ref={messagesEndRef} />
                </div>

                <p className="disclosure">AI-generated responses powered by Google Gemini and grounded in Arnav's portfolio information. Messages are sent to Google to generate replies; don't share personal data.</p>

                {/* INPUT */}
                <div className="chat-input-area">
                  <textarea
                    ref={inputRef}
                    aria-label="Your message"
                    value={input}
                    onChange={handleInput}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask about Arnav..."
                    rows={1}
                    maxLength={2000}
                  />

                  <div>
                    {SpeechRecognition && <button aria-label={isListening ? 'Stop voice input' : 'Start voice input'} onClick={toggleListening}>
                      {isListening ? <MicOff size={16} /> : <Mic size={16} />}
                    </button>}

                    <button
                      aria-label="Send message"
                      onClick={() => handleSend()}
                      disabled={!input.trim() || loading}
                    >
                      <Send size={16} />
                    </button>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}