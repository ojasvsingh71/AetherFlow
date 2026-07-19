import { create } from 'zustand';
import { Task, WorkflowNode, ChatMessage } from '../../domain/models';
import { aiService } from '../../infrastructure/services/aiService';

// ── Initial sprint tasks ──────────────────────────────────────────────────────
const initialTasks = [
  new Task({
    id: 'task-1',
    title: 'Update LLM API Endpoints',
    description: 'Migrate all v1 endpoints to v2. Ensure backwards compatibility for legacy workflows.',
    status: 'to-do',
    category: 'Backend',
    priority: 'low',
    commentsCount: 2,
    attachmentsCount: 1,
    assigneeAvatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA8_5Ibj6o_ZjhBvkI4hbAXodhgS2ne6xZaoUH7KeD9S-fEX0llcMqRocD1PbyY0Z3wjxGinWQEytyW2koK0_DFyZLcYgY-0ZNUiwVWggh1LD2J72SeH4eWqPMfgXz_DHKi3wrGKT-XqmitCPooGIQ3iBi1sx0BIlvihrYbBsituqXbKzhTnhmt0pTv5ScyBTzxCku-VGBd0nNIMGp5xAImhmqbdkuK6sLpzqdBEfsiCpX86HhkKQvX'
  }),
  new Task({
    id: 'task-2',
    title: 'Design Generative Image Modal',
    description: 'Create components and specs for generative assets popups.',
    status: 'in-progress',
    category: 'UI/UX',
    priority: 'medium',
    progress: 65,
    commentsCount: 3,
    assigneeAvatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAkWeQ2ELT4Qjuhezq6PzJA1iTvUAtqMz4kUcO-M1iWUGMcXnP0aFCQ3gK-_69fYqKhrB9KjYyJ4tF2AINCmbY6ty-9ye5hzXT0k_ih8N1Bqwm502MOsHzx3M1-fD9ljLqQQDaGVJrsiPihITKeg-kulATYHd22WNl3kOhBfUH1lv9iYWheUFlG-wzbfOca6hXOqa2p15UOf_bVvWHaAz2zgIZ_246rOlGMUxNExHCsGEu5BA8CCsX-'
  }),
  new Task({ id: 'task-3', title: 'Clean vector dataset 1A', description: 'Remove outliers and re-embed documents for vector storage searches.', status: 'done', category: 'Data Prep', priority: 'medium' }),
  ...Array.from({ length: 11 }, (_, i) => new Task({
    id: `task-done-${i}`,
    title: `Optimize vector search query ${i + 1}`,
    description: 'Sub-pipeline tasks for dataset indexing and query optimizations.',
    status: 'done',
    category: 'Data Prep',
    priority: 'low',
  }))
];

const initialNodes = [
  new WorkflowNode({ id: 'node-trigger-1', type: 'trigger', name: 'Unread Emails', details: 'Filters: "Client Alpha"', subDetails: 'Trigger', position: { x: 80, y: 160 } }),
  new WorkflowNode({ id: 'node-action-1', type: 'action', name: 'Summarize & Extract Tasks', details: 'Model: Gemini Pro', subDetails: 'AI Action', position: { x: 520, y: 260 } }),
  new WorkflowNode({ id: 'node-output-1', type: 'output', name: 'Add to Kanban', details: 'Board: "Q3 Roadmap"', subDetails: 'Output', position: { x: 960, y: 160 } })
];

const initialConnections = [
  { from: 'node-trigger-1', to: 'node-action-1', active: true },
  { from: 'node-action-1', to: 'node-output-1', active: false }
];

const initialChat = [
  new ChatMessage({ id: 'chat-1', sender: 'user', text: 'Can you summarize the key points from my last 3 meetings?', timestamp: '10:42 AM' }),
  new ChatMessage({
    id: 'chat-2',
    sender: 'ai',
    text: 'Switch to the Meeting tab and paste your transcript — I\'ll extract a full summary, key decisions, and actionable tasks automatically.',
    suggestions: ['Open Meeting tab', 'Prioritize sprint tasks'],
    timestamp: '10:43 AM'
  })
];

// ── Store ─────────────────────────────────────────────────────────────────────
export const useStore = create((set, get) => ({
  // ── Existing state ──
  tasks: initialTasks,
  workflowNodes: initialNodes,
  workflowConnections: initialConnections,
  chatHistory: initialChat,
  activeTab: 'meeting',           // now defaults to meeting view
  drawerOpen: true,
  isAiPrioritizing: false,
  isAiResponding: false,
  searchQuery: '',
  categoryFilter: 'all',
  priorityFilter: 'all',

  // ── NEW: Meeting state ──
  isSummarizing: false,
  activeSummary: null,            // MeetingSummary | null
  transcripts: [],                // history of past transcripts
  extractedSummaryIds: [],        // prevent duplicate task extraction from one summary

  // ── Basic actions ──
  setActiveTab: (tab) => set({ activeTab: tab }),
  setDrawerOpen: (open) => set({ drawerOpen: open }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setCategoryFilter: (cat) => set({ categoryFilter: cat }),
  setPriorityFilter: (pri) => set({ priorityFilter: pri }),

  // ── Task CRUD ──
  addTask: (taskData) => set((state) => ({ tasks: [new Task(taskData), ...state.tasks] })),
  updateTask: (id, fields) => set((state) => ({
    tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...fields } : t))
  })),
  deleteTask: (id) => set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) })),

  // ── Progress tick ──
  incrementProgress: () => {
    set((state) => {
      const completed = [];
      const updatedTasks = state.tasks.map((task) => {
        if (task.status === 'in-progress') {
          const next = Math.min(100, task.progress + Math.floor(Math.random() * 8) + 2);
          if (next >= 100) { completed.push(task); return { ...task, progress: 100, status: 'done' }; }
          return { ...task, progress: next };
        }
        return task;
      });
      const newMessages = completed.map((task) =>
        new ChatMessage({ sender: 'ai', text: `🎯 Task "${task.title}" hit 100% — moved to Done!`, suggestions: ['Check dashboard'] })
      );
      return { tasks: updatedTasks, chatHistory: newMessages.length ? [...state.chatHistory, ...newMessages] : state.chatHistory };
    });
  },

  // ── NEW: Meeting Summarization ──
  summarizeTranscript: async (rawText, meetingType, attendees) => {
    set({ isSummarizing: true, activeSummary: null });
    try {
      const summary = await aiService.summarizeTranscript(rawText, meetingType, attendees);
      // Attach title from meetingType
      summary.title = meetingType || 'Meeting Summary';
      set((state) => ({
        activeSummary: summary,
        transcripts: [
          ...state.transcripts,
          {
            id: summary.transcriptId || summary.id,
            meetingType: summary.title,
            rawText,
            attendees,
            createdAt: summary.createdAt,
          },
        ],
      }));
    } catch (err) {
      console.error('Summarization failed', err);
    } finally {
      set({ isSummarizing: false });
    }
  },

  clearSummary: () => set({ activeSummary: null }),

  // ── NEW: Accept action items → push to Kanban ──
  acceptActionItems: () => {
    const { activeSummary } = get();
    if (!activeSummary) {
      console.warn('Task extraction skipped: no active meeting summary found.');
      return 0;
    }

    const summaryId = activeSummary.id || `${activeSummary.title}-${activeSummary.createdAt}`;
    if (get().extractedSummaryIds.includes(summaryId)) {
      console.warn('Task extraction skipped: this summary was already extracted.');
      return 0;
    }

    const actionItems = Array.isArray(activeSummary.actionItems) ? activeSummary.actionItems : [];
    const newTasks = actionItems.map((item) =>
      new Task({
        title: item.title,
        description: `Extracted from meeting: "${activeSummary.title}". Owner: ${item.assignee || 'Unassigned'}`,
        category: 'Meeting',
        priority: item.priority || 'medium',
        status: 'to-do',
        assignee: item.assignee || '',
        dueDate: item.dueDate || '',
        isAiSuggested: true,
        fromMeeting: true,
      })
    );

    const aiMsg = new ChatMessage({
      sender: 'ai',
      text: newTasks.length
        ? `✅ Pushed ${newTasks.length} action items from "${activeSummary.title}" to your Sprint board! Switch to the Tasks tab to manage them.`
        : `ℹ️ "${activeSummary.title}" had no action items to push.`,
      suggestions: newTasks.length ? ['Open Tasks', 'Prioritize board'] : ['Open Meeting tab'],
    });
    set((state) => ({
      tasks: [...newTasks, ...state.tasks],
      chatHistory: [...state.chatHistory, aiMsg],
      extractedSummaryIds: [...state.extractedSummaryIds, summaryId],
    }));

    return newTasks.length;
  },

  // ── Workflow actions ──
  addWorkflowNode: (nodeData) => set((state) => ({ workflowNodes: [...state.workflowNodes, new WorkflowNode(nodeData)] })),
  updateWorkflowNode: (id, fields) => set((state) => ({ workflowNodes: state.workflowNodes.map((n) => (n.id === id ? { ...n, ...fields } : n)) })),
  deleteWorkflowNode: (id) => set((state) => ({
    workflowNodes: state.workflowNodes.filter((n) => n.id !== id),
    workflowConnections: state.workflowConnections.filter((c) => c.from !== id && c.to !== id)
  })),
  addWorkflowConnection: (from, to) => set((state) => {
    if (state.workflowConnections.some((c) => c.from === from && c.to === to)) return {};
    const active = from.includes('trigger') || state.workflowConnections.some((c) => c.to === from && c.active);
    return { workflowConnections: [...state.workflowConnections, { from, to, active }] };
  }),
  deleteWorkflowConnection: (from, to) => set((state) => ({
    workflowConnections: state.workflowConnections.filter((c) => !(c.from === from && c.to === to))
  })),

  // ── AI Prioritization ──
  runAiPrioritization: async () => {
    if (get().isAiPrioritizing) return;
    set({ isAiPrioritizing: true });
    try {
      const optimized = await aiService.prioritizeTasks(get().tasks);
      set({ tasks: optimized });
      const msg = new ChatMessage({
        sender: 'ai',
        text: '⚡ AI Prioritization complete! Elevated "Update LLM API Endpoints" to HIGH and injected "Refactor Context Window Logic" suggestion.',
        suggestions: ['Review optimization card', 'Generate workflow'],
      });
      set((state) => ({ chatHistory: [...state.chatHistory, msg] }));
    } catch (err) {
      console.error('AI Prioritization failed', err);
    } finally {
      set({ isAiPrioritizing: false });
    }
  },

  // ── Chat / Intent Parser ──
  sendChatMessage: async (messageText) => {
    if (!messageText.trim()) return;
    const userMsg = new ChatMessage({ sender: 'user', text: messageText });
    set((state) => ({ chatHistory: [...state.chatHistory, userMsg], isAiResponding: true }));

    const text = messageText.toLowerCase();

    // Meeting tab shortcut
    if (text.includes('meeting') || text.includes('transcript') || text.includes('summarize')) {
      await new Promise((r) => setTimeout(r, 800));
      get().setActiveTab('meeting');
      const msg = new ChatMessage({
        sender: 'ai',
        text: '📋 Opening the Meeting Intelligence tab! Paste your transcript there to get a full AI summary and action items.',
        suggestions: ['Load sample transcript'],
      });
      set((state) => ({ chatHistory: [...state.chatHistory, msg], isAiResponding: false }));
      return;
    }

    // Task creation
    if (text.includes('create task') || text.includes('add task')) {
      await new Promise((r) => setTimeout(r, 1200));
      let title = 'AI Generated Task';
      let category = 'General';
      const titleMatch = messageText.match(/(?:create|add)\s+task\s+["']?([^"']+)["']?/i);
      if (titleMatch?.[1]) title = titleMatch[1];
      const catMatch = messageText.match(/in\s+["']?([^"']+)["']?$/i);
      if (catMatch?.[1]) { category = catMatch[1]; title = title.replace(/\s+in\s+.*$/i, '').trim(); }
      get().addTask({ title, description: `Created via Aether Chat: "${messageText}"`, category, priority: 'medium', status: 'to-do', isAiSuggested: true });
      const msg = new ChatMessage({ sender: 'ai', text: `✅ Added task "${title}" in category "${category}" to your Sprint board.`, suggestions: ['Add priority', 'Open dashboard'] });
      set((state) => ({ chatHistory: [...state.chatHistory, msg], isAiResponding: false }));
      return;
    }

    // Prioritize
    if (text.includes('prioritize') || text.includes('optimize board')) {
      set({ isAiResponding: false });
      await get().runAiPrioritization();
      return;
    }

    // Workflow
    if (text.includes('generate workflow') || text.includes('create workflow')) {
      const match = messageText.match(/(?:generate|create)\s+workflow\s+(?:for\s+)?(.*)/i);
      const prompt = match?.[1] || 'Kanban workflow';
      await get().generateWorkflowFromAI(prompt);
      return;
    }

    // Fallback
    try {
      const response = await aiService.chatCompletion(messageText);
      set((state) => ({ chatHistory: [...state.chatHistory, response] }));
    } catch (err) {
      console.error('Chat failed', err);
    } finally {
      set({ isAiResponding: false });
    }
  },

  // ── Workflow AI generation ──
  generateWorkflowFromAI: async (prompt) => {
    set({ isAiResponding: true });
    try {
      const { nodes, connections } = await aiService.generateWorkflowFromPrompt(prompt);
      set({ workflowNodes: nodes, workflowConnections: connections, activeTab: 'workflows' });
      const msg = new ChatMessage({ sender: 'ai', text: `🤖 Generated workflow for: "${prompt}". Check the Workflows canvas!`, suggestions: ['Analyze canvas'] });
      set((state) => ({ chatHistory: [...state.chatHistory, msg] }));
    } catch (err) {
      console.error('Workflow generation failed', err);
    } finally {
      set({ isAiResponding: false });
    }
  },

  // ── Drawer: insert AI task ──
  addTaskFromAI: (title, category, priority, description) => {
    set((state) => ({ tasks: [new Task({ title, category, priority, description, isAiSuggested: true }), ...state.tasks] }));
  },
}));
