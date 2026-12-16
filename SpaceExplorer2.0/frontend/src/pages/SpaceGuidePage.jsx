import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { sendSpaceGuideMessageAPI } from '../services/api';
import { loadSkyContext } from '../services/skyCalculator';

const CHAT_STORAGE_KEY = 'se_space_guide_chat';

const STARTER_PROMPTS = [
  'What can I see in my sky tonight?',
  'Explain tonight’s Moon phase simply',
  'Best beginner telescope for city skies?',
  'How do stars and nebulae form?'
];

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Hi! I'm Space Guide, your astronomy companion powered by Gemini. Ask me anything about tonight's sky, planets, constellations, telescopes, or space science!"
};

function readStoredMessages() {
  try {
    const raw = localStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return [WELCOME_MESSAGE];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [WELCOME_MESSAGE];
  } catch {
    return [WELCOME_MESSAGE];
  }
}

export default function SpaceGuidePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const [messages, setMessages] = useState(readStoredMessages);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [skyContext] = useState(() => loadSkyContext());

  const bottomRef = useRef(null);
  const consumedQueryRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-40)));
    } catch {
      // Ignore storage quota issues
    }
  }, [messages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const sendPrompt = useCallback(
    async (text) => {
      const trimmed = text.trim();
      if (!trimmed || sending) return;

      const userMsg = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: trimmed
      };

      const nextHistory = [...messages, userMsg];
      setMessages(nextHistory);
      setInput('');
      setSending(true);

      try {
        const apiMessages = nextHistory
          .filter((m) => m.id !== 'welcome')
          .map(({ role, content }) => ({ role, content }));

        const reply = await sendSpaceGuideMessageAPI(apiMessages, skyContext);
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            content: reply
          }
        ]);
      } catch (err) {
        showToast(err.message || 'Could not reach Space Guide.', 'error');
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            content: `⚠️ ${err.message || 'Space Guide is temporarily unreachable. Please check your backend server and GEMINI_API_KEY.'}`
          }
        ]);
      } finally {
        setSending(false);
      }
    },
    [messages, sending, skyContext, showToast]
  );

  // Support deep links from TonightPage (e.g. /guide?q=...)
  useEffect(() => {
    const q = searchParams.get('q');
    if (q && consumedQueryRef.current !== q) {
      consumedQueryRef.current = q;
      setSearchParams({}, { replace: true });
      sendPrompt(q);
    }
  }, [searchParams, setSearchParams, sendPrompt]);

  const handleSubmit = (e) => {
    e.preventDefault();
    sendPrompt(input);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendPrompt(input);
    }
  };

  const handleClearChat = () => {
    localStorage.removeItem(CHAT_STORAGE_KEY);
    setMessages([WELCOME_MESSAGE]);
    showToast('Chat history cleared.', 'info');
  };

  return (
    <div id="page-guide" className="page active guide-page">
      <div className="guide-shell">
        <div className="guide-header">
          <div>
            <h1 className="glow-text guide-title">Space Guide AI</h1>
            {skyContext?.locationName ? (
              <div className="guide-context-pill mono">
                ✨ Sky-aware: {skyContext.locationName} · {skyContext.moonPhase} · Bortle{' '}
                {skyContext.bortle}
              </div>
            ) : (
              <div className="guide-context-pill mono">
                ✨ Powered by Gemini · Ask anything about the universe
              </div>
            )}
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleClearChat}>
            Clear Chat
          </button>
        </div>

        <div className="guide-messages" role="log" aria-live="polite">
          {messages.map((msg) => (
            <div key={msg.id} className={`chat-row ${msg.role === 'user' ? 'chat-user' : 'chat-ai'}`}>
              <div className="chat-avatar" aria-hidden="true">
                {msg.role === 'user' ? 'YOU' : '✨'}
              </div>
              <div className="chat-bubble">{msg.content}</div>
            </div>
          ))}

          {sending ? (
            <div className="chat-row chat-ai">
              <div className="chat-avatar" aria-hidden="true">
                ✨
              </div>
              <div className="chat-bubble chat-typing">
                <span />
                <span />
                <span />
              </div>
            </div>
          ) : null}

          <div ref={bottomRef} />
        </div>

        {messages.length <= 2 ? (
          <div className="guide-starters">
            {STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="starter-chip"
                onClick={() => sendPrompt(prompt)}
                disabled={sending}
              >
                {prompt}
              </button>
            ))}
          </div>
        ) : null}

        <form className="guide-input-bar" onSubmit={handleSubmit}>
          <textarea
            className="guide-textarea"
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about planets, stars, telescopes, or tonight's sky..."
            aria-label="Message Space Guide"
            disabled={sending}
          />
          <button
            type="submit"
            className="btn btn-primary guide-send-btn"
            disabled={sending || !input.trim()}
          >
            {sending ? '...' : 'Send'}
          </button>
        </form>
      </div>
    </div>
  );
}

