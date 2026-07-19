import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../state/store';

// ── Mock sample transcript ───────────────────────────────────────────────────
const SAMPLE_TRANSCRIPT = `[00:00:15] Alex: Let's kick things off by reviewing the current architecture. The data pipeline bottleneck is the main priority this sprint.

[00:00:22] Sarah: Agreed. I think we should transition from REST to GraphQL for the primary data ingestion layer to reduce over-fetching on the client side.

[00:01:05] David: That makes sense. However, our legacy DB schema needs a complete refactor before GraphQL resolvers can be implemented efficiently. That alone will take at least two sprints.

[00:01:45] Alex: OK, let's make that a tracked item. Sarah, can you draft the new GraphQL schema mapping first so we have a baseline?

[00:02:10] Sarah: Sure, I'll handle that. I'll have a draft by end of sprint.

[00:02:30] David: Also, security review flagged potential vulnerabilities in our current JWT token rotation strategy. We should adopt a stricter short-lived token model paired with HttpOnly cookies for refresh tokens.

[00:03:15] Alex: Good catch. David, can you update the auth flow documentation once we align on the new model? And let's schedule a follow-up sync for next Tuesday to review progress.

[00:03:45] David: Will do.

[00:04:00] Alex: Great. Let's also loop in the frontend team for the DB refactor timeline review. I'll set up that meeting.`;

// ── Token estimator (rough) ──────────────────────────────────────────────────
const estimateTokens = (text) => Math.ceil(text.trim().split(/\s+/).length * 1.35);

// ── Shimmer skeleton ─────────────────────────────────────────────────────────
function Shimmer({ className = '' }) {
  return (
    <div className={`animate-pulse bg-[#282a2b] rounded-lg ${className}`} />
  );
}

// ── Summary Panel ────────────────────────────────────────────────────────────
function SummaryPanel({ summary, onExtractTasks, onBack }) {
  const [taskStates, setTaskStates] = useState({});
  const completedCount = Object.values(taskStates).filter(Boolean).length;

  const toggleTask = (idx) =>
    setTaskStates((s) => ({ ...s, [idx]: !s[idx] }));

  return (
    <main className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-background">
      {/* Left: Summary */}
      <section className="flex-1 p-6 overflow-y-auto lg:border-r border-outline-variant/30 flex flex-col gap-6 relative custom-scrollbar bg-surface">
        {/* AI processing accent line */}
        <div className="absolute top-0 left-0 w-full h-[2px] ai-processing-line pointer-events-none" />

        <header className="flex flex-col gap-2 border-b border-outline-variant/50 pb-5">
          <div className="flex items-center gap-3">
            <span
              className="material-symbols-outlined text-primary-container"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              auto_awesome
            </span>
            <h2 className="text-xl font-semibold text-on-surface tracking-tight">
              {summary.title}
            </h2>
          </div>
          <div className="flex items-center gap-4 text-on-surface-variant text-xs font-mono">
            <span>
              {new Date(summary.createdAt).toLocaleDateString('en-US', {
                month: 'short', day: 'numeric', year: 'numeric'
              })}
            </span>
            <span className="px-2 py-1 bg-surface-container rounded-full flex items-center gap-1 text-primary-container">
              <span className="material-symbols-outlined text-[13px]">psychiatry</span>
              AI Generated
            </span>
          </div>
          {/* Participants */}
          {summary.participants?.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {summary.participants.map((p, idx) => (
                <span
                  key={`${p}-${idx}`}
                  className="px-3 py-1 bg-[#2A2A2A] rounded-full text-primary-container text-[11px] font-semibold flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[12px]">person</span>
                  {p}
                </span>
              ))}
            </div>
          )}
        </header>

        <div className="flex flex-col gap-6">
          {/* Summary card */}
          <article className="bg-surface-container rounded-xl p-5 border-t-2 border-primary-container">
            <h3 className="font-bold text-base mb-3 text-on-surface">Meeting Summary</h3>
            <p className="text-on-surface-variant text-sm leading-relaxed">{summary.summary}</p>
          </article>

          {/* Key Decisions */}
          {summary.keyDecisions?.length > 0 && (
            <article className="bg-surface-container rounded-xl p-5 border-t-2 border-[#474746]">
              <h3 className="font-bold text-base mb-3 text-on-surface">Key Decisions</h3>
              <ul className="list-disc list-inside space-y-2 text-on-surface-variant text-sm">
                {summary.keyDecisions.map((d, i) => (
                  <li key={`${d}-${i}`}>{d}</li>
                ))}
              </ul>
            </article>
          )}
        </div>

        <button
          onClick={onBack}
          className="mt-auto flex items-center gap-2 text-xs text-on-surface-variant hover:text-primary transition-colors self-start cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          New Transcript
        </button>
      </section>

      {/* Right: Action Items */}
      <aside className="w-full lg:w-[420px] bg-surface-container-low p-6 overflow-y-auto flex flex-col gap-5 shrink-0 relative custom-scrollbar border-t lg:border-t-0 lg:border-l border-outline-variant/30">
        {/* Radial glow bg */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(circle at top right, rgba(0,209,255,0.06), transparent 50%)' }}
        />

        <header className="flex justify-between items-center pb-4 border-b border-outline-variant/50 relative z-10">
          <h2 className="text-lg font-semibold text-on-surface">Action Items</h2>
          <span className={`px-3 py-1 rounded-full text-xs font-mono transition-all ${
            completedCount === summary.actionItems.length && summary.actionItems.length > 0
              ? 'bg-primary-container/20 text-primary-container shadow-[0_0_10px_rgba(0,209,255,0.2)]'
              : 'bg-[#2A2A2A] text-on-surface-variant'
          }`}>
            {completedCount}/{summary.actionItems.length} Completed
          </span>
        </header>

        <div className="flex flex-col gap-3 relative z-10">
          {summary.actionItems.map((item, idx) => (
            <label
              key={`${item.title}-${item.assignee || 'unassigned'}-${idx}`}
              className="group flex items-start gap-4 p-4 rounded-xl bg-surface-container-high border border-outline-variant hover:border-primary-container hover:shadow-[0_0_15px_rgba(0,209,255,0.15)] transition-all cursor-pointer"
            >
              <div className="relative flex items-center justify-center w-5 h-5 mt-0.5 flex-shrink-0">
                <input
                  type="checkbox"
                  checked={!!taskStates[idx]}
                  onChange={() => toggleTask(idx)}
                  className="peer appearance-none w-5 h-5 rounded border border-outline-variant checked:bg-primary-container checked:border-primary-container focus:ring-1 focus:ring-primary-container focus:ring-offset-1 focus:ring-offset-surface-container-high transition-all cursor-pointer"
                />
                <span
                  className="material-symbols-outlined absolute text-black opacity-0 peer-checked:opacity-100 pointer-events-none"
                  style={{ fontSize: 16, fontWeight: 900 }}
                >
                  check
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm transition-colors ${
                  taskStates[idx]
                    ? 'line-through text-on-surface-variant'
                    : 'text-on-surface group-hover:text-primary-container'
                }`}>
                  {item.title}
                </p>
                <div className="flex flex-wrap items-center gap-3 mt-2 text-on-surface-variant text-[11px]">
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-[13px]">person</span>
                    {item.assignee || 'Unassigned'}
                  </span>
                  {item.priority === 'high' && (
                    <span className="flex items-center gap-1 text-error">
                      <span className="material-symbols-outlined text-[13px]">warning</span>
                      High Priority
                    </span>
                  )}
                  {item.dueDate && (
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[13px]">calendar_today</span>
                      {item.dueDate}
                    </span>
                  )}
                </div>
              </div>
            </label>
          ))}
        </div>

        {/* Push to Kanban CTA */}
        <button
          onClick={onExtractTasks}
          disabled={!summary.actionItems?.length}
          className="mt-auto flex items-center justify-center gap-2 w-full py-3 rounded-lg bg-primary-container text-[#000] font-semibold text-sm hover:shadow-[0_0_20px_rgba(0,209,255,0.4)] transition-all cursor-pointer relative z-10 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span className="material-symbols-outlined text-lg">add_task</span>
          Push All Tasks to Sprint Board
        </button>
      </aside>
    </main>
  );
}

// ── Loading skeleton ─────────────────────────────────────────────────────────
function LoadingSkeleton() {
  return (
    <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
      <section className="flex-1 p-6 flex flex-col gap-6 border-r border-outline-variant/30 relative">
        <div className="absolute top-0 left-0 w-full h-[2px] ai-processing-line pointer-events-none" />
        <div className="flex items-center gap-3 pb-5 border-b border-outline-variant/50">
          <Shimmer className="w-6 h-6 rounded-full" />
          <Shimmer className="w-64 h-7" />
        </div>
        <div className="space-y-4">
          <Shimmer className="w-full h-5" />
          <Shimmer className="w-5/6 h-5" />
          <Shimmer className="w-4/6 h-5" />
        </div>
        <div className="space-y-3 mt-4">
          <Shimmer className="w-40 h-6" />
          <Shimmer className="w-full h-4" />
          <Shimmer className="w-full h-4" />
          <Shimmer className="w-3/4 h-4" />
        </div>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="flex flex-col items-center gap-3">
            <span className="material-symbols-outlined text-primary-container text-4xl animate-pulse">auto_awesome</span>
            <p className="text-primary-container text-sm font-semibold animate-pulse">Analysing transcript…</p>
          </div>
        </div>
      </section>
      <aside className="w-full lg:w-[420px] p-6 flex flex-col gap-4 bg-surface border-l border-outline-variant/30">
        <div className="flex justify-between items-center pb-4 border-b border-outline-variant/50">
          <Shimmer className="w-32 h-6" />
          <Shimmer className="w-24 h-5 rounded-full" />
        </div>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="p-4 rounded-xl bg-surface-container-high border border-outline-variant space-y-2">
            <Shimmer className="w-full h-4" />
            <Shimmer className="w-3/4 h-3" />
          </div>
        ))}
      </aside>
    </main>
  );
}

// ── Main Component ───────────────────────────────────────────────────────────
export default function MeetingSummarizer() {
  const { isSummarizing, activeSummary, summarizeTranscript, acceptActionItems, clearSummary, setActiveTab } = useStore();

  const [transcriptText, setTranscriptText] = useState('');
  const [meetingType, setMeetingType] = useState('Sprint Planning');
  const [attendees, setAttendees] = useState('');
  const fileInputRef = useRef(null);

  const tokenCount = estimateTokens(transcriptText || ' ');
  const isReady = transcriptText.trim().length > 20;

  // Auto-grow textarea
  const textareaRef = useRef(null);
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [transcriptText]);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const nextText = typeof ev.target?.result === 'string' ? ev.target.result : '';
      setTranscriptText(nextText);
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const nextText = typeof ev.target?.result === 'string' ? ev.target.result : '';
      setTranscriptText(nextText);
    };
    reader.readAsText(file);
  };

  const handleGenerate = () => {
    if (!isReady || isSummarizing) return;
    summarizeTranscript(transcriptText, meetingType, attendees);
  };

  const handleExtract = () => {
    const extractedCount = acceptActionItems();
    if (extractedCount <= 0) return;
    clearSummary();
    setTranscriptText('');
    setAttendees('');
    setActiveTab('dashboard');
  };

  const handleBack = () => {
    clearSummary();
    setTranscriptText('');
    setAttendees('');
  };

  // ── If summarising → loading UI
  if (isSummarizing) return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <TopBar />
      <LoadingSkeleton />
    </div>
  );

  // ── If summary ready → split-view
  if (activeSummary) return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <TopBar />
      <SummaryPanel summary={activeSummary} onExtractTasks={handleExtract} onBack={handleBack} />
    </div>
  );

  // ── Default → transcript input UI
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <TopBar />
      <div className="flex-1 overflow-y-auto p-6 flex items-start justify-center custom-scrollbar">
        <div className="w-full max-w-4xl glass-panel rounded-2xl overflow-hidden shadow-2xl relative">
          {/* Ambient top accent */}
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-primary-container to-transparent opacity-50 pointer-events-none" />

          {/* Header */}
          <div className="px-8 py-6 border-b border-surface-variant flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-surface-container-highest flex items-center justify-center border border-surface-variant text-primary-container shadow-[0_0_15px_rgba(0,209,255,0.2)]">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
                  graphic_eq
                </span>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-on-surface">Meeting Intelligence</h2>
                <p className="text-sm text-on-surface-variant mt-0.5">
                  Paste a transcript to extract insights and actionable tasks.
                </p>
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="p-8 space-y-6">
            {/* Context fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider block">
                  Meeting Type
                </label>
                <div className="relative">
                  <select
                    value={meetingType}
                    onChange={(e) => setMeetingType(e.target.value)}
                    className="w-full bg-surface text-on-surface border border-surface-variant rounded-lg px-4 py-3 appearance-none focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all text-sm cursor-pointer"
                  >
                    <option>Sprint Planning</option>
                    <option>Client Sync</option>
                    <option>Brainstorming</option>
                    <option>1:1 Review</option>
                    <option>Architecture Review</option>
                    <option>Team Standup</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none text-lg">
                    expand_more
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider block">
                  Attendees (Optional)
                </label>
                <input
                  type="text"
                  value={attendees}
                  onChange={(e) => setAttendees(e.target.value)}
                  placeholder="e.g. Alex, Sarah, Design Team"
                  className="w-full bg-surface text-on-surface border border-surface-variant rounded-lg px-4 py-3 focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all text-sm placeholder:text-on-surface-variant/40"
                />
              </div>
            </div>

            {/* Dropzone */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-primary-container text-sm">bolt</span>
                  Transcript Dropzone
                </label>
                <span className="text-[11px] text-on-surface-variant bg-surface-container px-2 py-1 rounded">
                  {isReady ? `~${tokenCount.toLocaleString()} tokens` : 'Auto-detecting language'}
                </span>
              </div>

              <div
                className="relative group rounded-xl border border-outline-variant/60 bg-surface-container-low shadow-[inset_0_0_0_1px_rgba(0,0,0,0.15)] focus-within:border-primary-container focus-within:shadow-[0_0_0_1px_rgba(0,209,255,0.5),0_0_18px_rgba(0,209,255,0.15)] transition-all"
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
              >
                <textarea
                  ref={textareaRef}
                  value={transcriptText}
                  onChange={(e) => setTranscriptText(e.target.value)}
                  rows={12}
                  className="w-full bg-transparent text-on-surface border-0 rounded-xl p-6 focus:outline-none font-mono text-[13px] resize-none custom-scrollbar placeholder:text-on-surface-variant/30 relative z-10 leading-relaxed"
                  placeholder={`[00:00:15] Alex: Let's kick things off...\n\n[00:00:22] Sarah: I agree, the main bottleneck is...\n\nPaste your raw meeting transcript or rough notes here. The AI will extract action items, summarise key decisions, and identify blockers.`}
                />
                {/* Drag-drop visual hint when empty */}
                {!transcriptText && (
                  <div className="absolute inset-0 border-2 border-dashed border-surface-variant rounded-xl pointer-events-none group-hover:border-primary-container/50 group-focus-within:border-primary-container/60 transition-colors z-0 flex flex-col items-center justify-center">
                    <span className="material-symbols-outlined text-4xl text-on-surface-variant/20 mt-16">upload_file</span>
                    <p className="text-xs text-on-surface-variant/30 mt-2">or drag & drop a .txt / .vtt / .srt file</p>
                  </div>
                )}
              </div>

              {/* Upload + Sample */}
              <div className="flex items-center gap-4 pt-1">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors text-xs cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">upload_file</span>
                  Upload .txt / .vtt / .srt
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.vtt,.srt"
                  className="hidden"
                  onChange={handleFileUpload}
                />
                <span className="text-outline">|</span>
                <button
                  onClick={() => setTranscriptText(SAMPLE_TRANSCRIPT)}
                  className="flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors text-xs cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">auto_awesome</span>
                  Load Sample Transcript
                </button>
              </div>
            </div>
          </div>

          {/* Footer / CTA */}
          <div className="bg-surface-container-lowest px-8 py-5 border-t border-surface-variant flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`h-2 w-2 rounded-full ${isReady ? 'bg-primary-container animate-pulse' : 'bg-outline'}`} />
              <span className="text-[11px] text-on-surface-variant font-mono">
                {isReady
                  ? `Ready · ~${tokenCount.toLocaleString()} tokens estimated`
                  : 'Paste or upload a transcript to begin'}
              </span>
            </div>
            <button
              onClick={handleGenerate}
              disabled={!isReady}
              className="bg-primary-container text-[#000] font-semibold px-6 py-3 rounded-lg flex items-center gap-2 hover:shadow-[0_0_20px_rgba(0,209,255,0.4)] transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 cursor-pointer text-sm"
            >
              <span className="material-symbols-outlined">auto_awesome</span>
              Generate AI Summary &amp; Tasks
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Small top bar re-used inside the meeting view
function TopBar() {
  return null; // Topbar is handled by App.jsx at the layout level
}
