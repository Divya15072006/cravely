import { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Sparkles } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const STARTER_PROMPTS = [
  'Any promo codes available?',
  'Recommend something smoky & spicy',
  'How do I reorder a past meal?',
];

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Welcome to Cravely. Ask me about menu picks, allergens, promo codes, or any order help!',
    },
  ]);

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const sendMessage = async (textToSend) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || loading) return;

    const updatedMessages = [...messages, { role: 'user', content: trimmed }];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: updatedMessages }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to get response');

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.reply },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            "Sorry, I couldn't connect right now (our free server may be waking up—try again in ~30 seconds!).",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: 'fixed', bottom: '1.75rem', right: '1.75rem', zIndex: 1000 }}>
      {isOpen ? (
        <div
          style={{
            width: '350px',
            maxWidth: 'calc(100vw - 32px)',
            height: '460px',
            backgroundColor: 'var(--color-chocolate, #1c1613)',
            color: 'var(--color-ivory, #f5efe6)',
            border: '1px solid var(--color-caramel, #c87d55)',
            borderRadius: '12px',
            boxShadow: '0 16px 40px rgba(0,0,0,0.45)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: '14px 16px',
              borderBottom: '1px solid rgba(200, 125, 85, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Bot size={20} style={{ color: 'var(--color-caramel, #c87d55)' }} />
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>
                  Cravely Concierge
                </div>
                <div style={{ fontSize: '0.75rem', opacity: 0.75 }}>
                  Menu, Orders & Culinary Help
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              style={{
                background: 'transparent',
                border: 'none',
                color: 'inherit',
                cursor: 'pointer',
              }}
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages */}
          <div
            style={{
              flex: 1,
              padding: '14px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              fontSize: '0.88rem',
              lineHeight: 1.45,
            }}
          >
            {messages.map((m, idx) => (
              <div
                key={idx}
                style={{
                  alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                  backgroundColor:
                    m.role === 'user'
                      ? 'var(--color-caramel, #c87d55)'
                      : 'rgba(255, 255, 255, 0.08)',
                  color:
                    m.role === 'user'
                      ? 'var(--color-chocolate, #140f0c)'
                      : 'inherit',
                  padding: '9px 12px',
                  borderRadius: '10px',
                  maxWidth: '85%',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {m.content}
              </div>
            ))}

            {messages.length === 1 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '4px' }}>
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => sendMessage(prompt)}
                    style={{
                      fontSize: '0.75rem',
                      padding: '5px 9px',
                      borderRadius: '999px',
                      border: '1px solid var(--color-caramel, #c87d55)',
                      background: 'transparent',
                      color: 'inherit',
                      cursor: 'pointer',
                    }}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div style={{ fontSize: '0.8rem', opacity: 0.75 }}>Thinking...</div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            style={{
              padding: '10px',
              borderTop: '1px solid rgba(200, 125, 85, 0.35)',
              display: 'flex',
              gap: '8px',
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about food, orders, promos..."
              style={{
                flex: 1,
                padding: '8px 10px',
                borderRadius: '8px',
                border: '1px solid rgba(200, 125, 85, 0.45)',
                background: 'transparent',
                color: 'inherit',
                fontSize: '0.85rem',
              }}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              style={{
                padding: '8px 12px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: 'var(--color-caramel, #c87d55)',
                color: 'var(--color-chocolate, #140f0c)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      ) : (
        <button
          onClick={() => {
            setIsHovered(false);
            setIsOpen(true);
          }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          aria-label="Open Cravely Concierge"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '9px',
            padding: '12px 18px',
            borderRadius: '999px',
            border: isHovered
              ? '1px solid #f0b38e'
              : '1px solid var(--color-caramel, #c87d55)',
            backgroundColor: 'var(--color-chocolate, #1c1613)',
            color: 'var(--color-ivory, #f5efe6)',
            boxShadow: isHovered
              ? '0 0 12px rgba(232, 168, 124, 0.85), 0 0 28px rgba(200, 125, 85, 0.65), 0 0 48px rgba(200, 125, 85, 0.35)'
              : '0 10px 25px rgba(0,0,0,0.35)',
            transform: isHovered ? 'translateY(-2px) scale(1.03)' : 'translateY(0) scale(1)',
            transition: 'all 0.25s ease',
            cursor: 'pointer',
            fontWeight: 500,
            fontSize: '0.9rem',
          }}
        >
          <Bot
            size={20}
            style={{
              color: isHovered ? '#f0b38e' : 'var(--color-caramel, #c87d55)',
              filter: isHovered ? 'drop-shadow(0 0 6px rgba(240, 179, 142, 0.9))' : 'none',
              transition: 'all 0.25s ease',
            }}
          />
          <span>Ask Cravely</span>
        </button>
      )}
    </div>
  );
}