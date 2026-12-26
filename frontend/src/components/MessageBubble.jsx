import { motion } from 'framer-motion';
import { Bot, User } from 'lucide-react';

export default function MessageBubble({ message }) {
  const isUser = message.role === 'user';
  const response = message?.response;

  if (!response) return null;

  return (
    <motion.div
      className={`bubble-row ${isUser ? 'bubble-user' : 'bubble-ai'}`}
      initial={{ opacity: 0, y: 12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
    >
      {/* AI Avatar */}
      {!isUser && (
        <div className="msg-avatar">
          <Bot size={14} />
        </div>
      )}

      <div className="bubble-content">

        {/* ---------------- USER MESSAGE ---------------- */}
        {isUser && (
          <div className="bubble bubble-user-msg">
            <FormattedText text={response.content} />
          </div>
        )}

        {!isUser && (
          <div className="bubble bubble-ai-msg">
            <FormattedText text={response.content} />
          </div>
        )}

        {/* ---------------- TIME ---------------- */}
        <span className={`bubble-time ${isUser ? 'time-right' : 'time-left'}`}>
          {formatTime(message.timestamp)}
        </span>
      </div>

      {/* USER AVATAR */}
      {isUser && (
        <div className="msg-avatar msg-avatar-user">
          <User size={14} />
        </div>
      )}
    </motion.div>
  );
}


/* ---------------- FORMATTED TEXT ---------------- */

function FormattedText({ text }) {
  const lines = text.split('\n');

  return (
    <span className="fmt-text">
      {lines.map((line, i) => {
        const formatted = line.split(/(\*\*[^*]+\*\*)/g).map((part, j) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={j}>{part.slice(2, -2)}</strong>;
          }
          return part.split(/(https?:\/\/[^\s)\]]*[^\s)\].,])/g).map((x, k) => k % 2 ? <a key={k} href={x} target="_blank" rel="noreferrer">{x}</a> : x);
        });

        return (
          <span key={i} className="fmt-line">
            {formatted}
            {i < lines.length - 1 && '\n'}
          </span>
        );
      })}
    </span>
  );
}


/* ---------------- TIME FORMAT ---------------- */

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  });
}