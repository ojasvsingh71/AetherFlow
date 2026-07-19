import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useStore } from '../state/store';

/* ── Toast ─────────────────────────────────────────────────── */
function useToast() {
  const [msg, setMsg] = useState('');
  const [visible, setVisible] = useState(false);
  const timer = useRef(null);

  const show = useCallback((text) => {
    setMsg(text);
    setVisible(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setVisible(false), 2800);
  }, []);

  return { msg, visible, show };
}

/* ── Message bubble ─────────────────────────────────────────── */
function MessageBubble({ message, onCopy, onInsert, onSuggestion }) {
  const isUser = message.sender === 'user';

  return (
    <div className={`flex flex-col gap-1 w-full ${isUser ? 'items-end pl-10' : 'items-start pr-10'}`}>
      {!isUser && (
        <div className="flex items-center gap-1.5 mb-1">
          <span className="material-symbols-outlined text-primary-container text-[14px]">auto_awesome</span>
          <span className="text-label-sm text-primary-container font-semibold">Aether</span>
        </div>
      )}

      <div
        className={`border text-sm max-w-full ${
          isUser
            ? 'bg-[#1E1E1E] border-[#2A2A2A] rounded-2xl rounded-tr-sm px-4 py-3 text-on-surface'
            : 'bg-primary-container/10 border-primary-container/30 rounded-2xl rounded-tl-sm px-5 py-4 text-on-surface ai-glow relative overflow-hidden group'
        }`}
      >
        <p className="leading-relaxed whitespace-pre-wrap">{message.text}</p>

        {/* Bullet points */}
        {message.bullets?.length > 0 && (
          <ul className="mt-3 space-y-1 pl-3 border-l-2 border-primary-container/20">
            {message.bullets.map((b, i) => (
              <li key={`${b}-${i}`} className="text-[13px] text-on-surface-variant list-disc list-inside">{b}</li>
            ))}
          </ul>
        )}

        {/* Draft block */}
        {message.meetingData && (
          <div className="mt-4">
            <p className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider mb-2">
              {message.meetingData.draftTitle}
            </p>
            <div className="bg-[#121212] border border-[#2A2A2A] rounded-lg p-3 text-xs text-on-surface relative">
              <pre className="whitespace-pre-wrap font-mono text-[12px]">{message.meetingData.draftBody}</pre>
              {/* Action buttons — always visible on mobile, hover on desktop */}
              <div className="flex gap-1 mt-2 justify-end md:absolute md:bottom-2 md:right-2 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-200">
                <button
                  onClick={() => onCopy(message.meetingData.draftBody)}
                  className="bg-[#2A2A2A] hover:bg-[#333535] p-1.5 rounded-md text-on-surface-variant hover:text-primary-container transition-colors cursor-pointer"
                  title="Copy to clipboard"
                >
                  <span className="material-symbols-outlined text-[15px]">content_copy</span>
                </button>
                <button
                  onClick={() => onInsert(message.meetingData)}
                  className="bg-[#2A2A2A] hover:bg-[#333535] p-1.5 rounded-md text-on-surface-variant hover:text-primary-container transition-colors cursor-pointer"
                  title="Add as task on board"
                >
                  <span className="material-symbols-outlined text-[15px]">add_task</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Timestamp */}
      <span className={`text-[10px] text-on-surface-variant/40 mt-0.5 ${isUser ? 'mr-1' : 'ml-1'}`}>
        {message.timestamp}
      </span>

      {/* Suggestion chips — only on last AI message */}
      {!isUser && message.suggestions?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-1.5 ml-1">
          {message.suggestions.map((s, i) => (
            <button
              key={`${s}-${i}`}
              onClick={() => onSuggestion(s)}
              className="bg-[#1E1E1E] border border-outline-variant/40 hover:border-primary-container/60 rounded-full px-3 py-1 text-[11px] text-on-surface-variant hover:text-primary-container transition-colors cursor-pointer flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[11px] text-primary-container">chevron_right</span>
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Main Drawer ─────────────────────────────────────────────── */
export default function AIAssistantDrawer() {
  const {
    drawerOpen,
    setDrawerOpen,
    chatHistory,
    sendChatMessage,
    isAiResponding,
    addTaskFromAI,
    generateWorkflowFromAI,
    setActiveTab,
  } = useStore();

  const [inputText, setInputText] = useState('');
  const chatEndRef = useRef(null);
  const textareaRef = useRef(null);
  const toast = useToast();

  // Auto-scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isAiResponding]);

  // Auto-grow textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
  }, [inputText]);

  const send = () => {
    if (!inputText.trim() || isAiResponding) return;
    sendChatMessage(inputText.trim());
    setInputText('');
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.show('📋 Copied to clipboard!');
    } catch {
      toast.show('⚠️ Copy failed — please copy manually.');
    }
  };

  const handleInsert = () => {
    addTaskFromAI(
      'Send Q3 Campaign Assets',
      'Marketing',
      'medium',
      'Extracted from AI meeting summary: Q3 campaign assets delivery for Friday.'
    );
    setActiveTab('dashboard');
    toast.show('✅ Task "Send Q3 Campaign Assets" added to Sprint board!');
  };

  const handleSuggestion = (suggestion) => {
    if (suggestion.toLowerCase().includes('workflow')) {
      generateWorkflowFromAI(suggestion);
    } else {
      sendChatMessage(suggestion);
    }
  };

  const QUICK_CHIPS = [
    'Draft weekly report',
    'Analyze current workflow',
    'Create task Deploy backend v2',
    'Prioritize board',
  ];

  // Only show suggestion chips for last AI message
  const lastAiMsgId = [...chatHistory].reverse().find((m) => m.sender === 'ai')?.id;

  return (
    <>
      {/* Toast */}
      <div className={`toast ${toast.visible ? 'show' : ''}`}>{toast.msg}</div>

      {/* Collapsed handle — rendered at fixed position on right edge */}
      {!drawerOpen && (
        <div
          onClick={() => setDrawerOpen(true)}
          className="fixed right-0 top-1/2 -translate-y-1/2 w-8 h-32 bg-[#252525] rounded-l-xl border border-r-0 border-[#2A2A2A] flex flex-col items-center justify-center cursor-pointer hover:w-10 hover:bg-[#2A2A2A] transition-all group z-50 shadow-[-4px_0_12px_rgba(0,0,0,0.4)]"
        >
          <span className="material-symbols-outlined text-primary-container group-hover:scale-110 transition-transform ai-glow">
            auto_awesome
          </span>
          <div className="absolute right-0 top-0 bottom-0 w-[1px] bg-primary-container shadow-[0_0_10px_#00d1ff]" />
        </div>
      )}

      {/* Expanded Drawer */}
      <aside
        className={`fixed right-0 top-0 h-full w-full md:w-[450px] bg-[#252525]/95 glass-overlay border-l border-outline-variant/30 flex flex-col z-50 shadow-[-12px_0_40px_rgba(0,0,0,0.5)] transition-transform duration-300 ${
          drawerOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <header className="flex items-center justify-between px-6 py-4 border-b border-outline-variant/20 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary-container/10 flex items-center justify-center border border-primary-container/30">
              <span className="material-symbols-outlined text-primary-container text-[18px] ai-text-glow">smart_toy</span>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-on-surface tracking-wide">Aether Assistant</h2>
              <p className="text-[10px] text-primary-container flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-primary-container animate-pulse" />
                Online · Gemini Pro
              </p>
            </div>
          </div>
          <button
            onClick={() => setDrawerOpen(false)}
            className="text-on-surface-variant hover:text-on-surface p-1.5 rounded-lg hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-5">
          {/* Date divider */}
          <div className="flex items-center gap-3 my-1">
            <div className="flex-1 h-px bg-outline-variant/20" />
            <span className="text-[10px] text-on-surface-variant/60 px-1">Today</span>
            <div className="flex-1 h-px bg-outline-variant/20" />
          </div>

          {chatHistory.map((message) => (
            <MessageBubble
              key={message.id}
              message={{
                ...message,
                // only render chips on the last ai message
                suggestions: message.id === lastAiMsgId ? message.suggestions : [],
              }}
              onCopy={handleCopy}
              onInsert={handleInsert}
              onSuggestion={handleSuggestion}
            />
          ))}

          {/* Typing loader */}
          {isAiResponding && (
            <div className="flex flex-col items-start gap-1 w-full pr-10">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="material-symbols-outlined text-primary-container text-[14px]">auto_awesome</span>
                <span className="text-label-sm text-primary-container animate-pulse">Aether is thinking…</span>
              </div>
              <div className="bg-primary-container/5 border border-primary-container/10 rounded-2xl rounded-tl-sm px-5 py-4 w-3/4 ai-glow relative overflow-hidden">
                <div className="absolute top-0 left-0 h-[2px] w-full bg-gradient-to-r from-transparent via-primary-container to-transparent animate-shimmer opacity-60" />
                <div className="space-y-2 animate-pulse">
                  <div className="h-2 bg-[#333535] rounded-full w-4/5" />
                  <div className="h-2 bg-[#333535] rounded-full w-full" />
                  <div className="h-2 bg-[#333535] rounded-full w-3/5" />
                </div>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Input area */}
        <div className="px-5 pb-5 pt-3 border-t border-outline-variant/10 flex-shrink-0">
          {/* Quick-fire chips */}
          <div className="flex gap-2 mb-3 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip}
                onClick={() => handleSuggestion(chip)}
                disabled={isAiResponding}
                className="flex-shrink-0 bg-[#2A2A2A] hover:bg-[#333535] border border-outline-variant/30 rounded-full px-3 py-1.5 text-[11px] text-on-surface flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[12px] text-primary-container">auto_awesome</span>
                {chip}
              </button>
            ))}
          </div>

          {/* Textarea + send */}
          <div className="relative bg-[#121212] border border-[#2A2A2A] rounded-xl overflow-hidden focus-within:border-primary-container focus-within:shadow-[inset_0_0_10px_rgba(0,209,255,0.05)] transition-all duration-200 group">
            <textarea
              ref={textareaRef}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={onKeyDown}
              disabled={isAiResponding}
              rows={1}
              className="w-full bg-transparent text-on-surface text-sm p-4 pr-24 resize-none focus:outline-none placeholder:text-on-surface-variant/40 disabled:opacity-60"
              placeholder="Ask Aether to analyze, draft, or automate…"
              style={{ minHeight: 56, maxHeight: 120 }}
            />
            <div className="absolute bottom-2 right-2 flex items-center gap-1">
              <button
                className="p-2 text-on-surface-variant hover:text-on-surface rounded-lg hover:bg-[#2A2A2A] transition-colors cursor-pointer"
                title="Attach file (coming soon)"
                onClick={() => toast.show('📎 File attachment coming in next release!')}
              >
                <span className="material-symbols-outlined text-[18px]">attach_file</span>
              </button>
              <button
                onClick={send}
                disabled={!inputText.trim() || isAiResponding}
                className="p-2 bg-primary-container text-[#000] rounded-lg hover:shadow-[0_0_15px_rgba(0,209,255,0.4)] transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center"
                title="Send (Enter)"
              >
                <span className="material-symbols-outlined text-[18px]">arrow_upward</span>
              </button>
            </div>
            {/* Bottom glow accent */}
            <div className="absolute bottom-0 left-0 h-[2px] w-full bg-gradient-to-r from-transparent via-primary-container to-transparent opacity-0 group-focus-within:opacity-100 transition-opacity" />
          </div>

          <p className="text-[10px] text-on-surface-variant/30 text-center mt-2">
            Aether · Shift+Enter for new line · Enter to send
          </p>
        </div>
      </aside>
    </>
  );
}
