/**
 * Infrastructure Service: aiService.js
 * Simulates Gemini API integration for the 3 core prototype features:
 *  1. Meeting summarization
 *  2. Action item extraction
 *  3. Task prioritization / chat completion
 *  4. Workflow generation
 */

import { Task, WorkflowNode, ChatMessage, MeetingSummary } from '../../domain/models';

// ── Helpers ──────────────────────────────────────────────────────────────────
const delay = (ms) => new Promise((res) => setTimeout(res, ms));

// Parse speaker names from timestamped lines like "[00:01] Alex: ..."
const extractParticipants = (text) => {
  const matches = text.match(/\]\s+([A-Z][a-z]+):/g) || [];
  const names = matches.map((m) => m.replace(/\]\s+/, '').replace(':', '').trim());
  return [...new Set(names)];
};

export const aiService = {
  // ── 1. Meeting Summarization ───────────────────────────────────────────────
  /**
   * Simulates Gemini-powered transcript summarization.
   * In production: replace with `fetch` call to Gemini API.
   * @param {string} rawText
   * @param {string} meetingType
   * @param {string} attendees  — comma-separated string from input
   * @returns {Promise<MeetingSummary>}
   */
  summarizeTranscript: async (rawText, meetingType = 'Meeting', attendees = '') => {
    await delay(2800); // simulate API round-trip

    const lc = rawText.toLowerCase();

    // Derive participants from transcript or from attendees input
    let participants = extractParticipants(rawText);
    if (participants.length === 0 && attendees) {
      participants = attendees.split(',').map((s) => s.trim()).filter(Boolean);
    }

    // ── Pattern-based smart summarisation (keyword-driven for demo) ──────────

    // GraphQL / Architecture meeting
    if (lc.includes('graphql') || lc.includes('architecture') || lc.includes('schema')) {
      return new MeetingSummary({
        transcriptId: null,
        summary:
          'The team agreed to transition from REST to GraphQL for the primary data ingestion pipeline to reduce over-fetching. A legacy DB schema refactor was identified as a prerequisite, extending the timeline by approximately two sprints. Security review also flagged JWT rotation vulnerabilities requiring immediate attention.',
        keyDecisions: [
          'Transition primary data layer from REST to GraphQL.',
          'DB schema refactor required before GraphQL resolvers can be implemented (2 sprint delay).',
          'Adopt short-lived JWT tokens + HttpOnly cookies for refresh tokens.',
        ],
        actionItems: [
          { title: 'Draft new GraphQL schema mapping', assignee: 'Sarah', priority: 'high', dueDate: 'End of sprint' },
          { title: 'Review DB refactor timeline with Engineering Team', assignee: 'Alex', priority: 'medium', dueDate: 'This week' },
          { title: 'Update Auth flow documentation', assignee: 'David', priority: 'medium', dueDate: 'Next sprint' },
          { title: 'Schedule follow-up sync for architecture review', assignee: 'Alex', priority: 'low', dueDate: 'Next Tuesday' },
        ],
        participants,
      });
    }

    // Sprint / Planning meeting
    if (lc.includes('sprint') || lc.includes('kanban') || lc.includes('backlog') || lc.includes('planning')) {
      return new MeetingSummary({
        transcriptId: null,
        summary:
          `Sprint ${meetingType} completed. The team reviewed the current backlog, agreed on priorities for the upcoming sprint, and identified key blockers. AI pipeline integration remains the highest priority item.`,
        keyDecisions: [
          'AI pipeline integration is top priority for the sprint.',
          'Blocked items require engineering escalation before the next standup.',
          'Weekly demo scheduled for end of sprint.',
        ],
        actionItems: [
          { title: 'Finalize sprint backlog and point estimates', assignee: participants[0] || 'Team', priority: 'high', dueDate: 'Today' },
          { title: 'Resolve engineering blockers identified in standup', assignee: participants[1] || 'Engineering', priority: 'high', dueDate: 'Tomorrow' },
          { title: 'Prepare end-of-sprint demo agenda', assignee: participants[0] || 'Team', priority: 'medium', dueDate: 'Friday' },
          { title: 'Update Jira tickets with new estimations', assignee: 'Team', priority: 'low', dueDate: 'This week' },
        ],
        participants,
      });
    }

    // Client / sales sync
    if (lc.includes('client') || lc.includes('sales') || lc.includes('deliverable') || lc.includes('campaign')) {
      return new MeetingSummary({
        transcriptId: null,
        summary:
          'Client sync completed. Key deliverables and timelines were confirmed. The team aligned on the Q3 campaign assets and agreed on communication cadence with the client.',
        keyDecisions: [
          'Q3 campaign assets due by Friday.',
          'Weekly status report to be sent every Monday.',
          'Engineering confirmed backend stability for client demo.',
        ],
        actionItems: [
          { title: 'Deliver Q3 campaign assets package', assignee: participants[0] || 'Design', priority: 'high', dueDate: 'Friday' },
          { title: 'Send weekly status report to client', assignee: participants[1] || 'PM', priority: 'medium', dueDate: 'Monday' },
          { title: 'Prepare backend demo environment', assignee: 'Engineering', priority: 'high', dueDate: 'Thursday' },
          { title: 'Draft follow-up email to client', assignee: participants[0] || 'PM', priority: 'low', dueDate: 'Today' },
        ],
        participants,
      });
    }

    // Generic fallback
    const wordCount = rawText.trim().split(/\s+/).length;
    return new MeetingSummary({
      transcriptId: null,
      summary:
        `Meeting summary generated from ${wordCount} words of transcript. Key discussion points were identified and action items extracted. Attendees reached consensus on the main agenda items.`,
      keyDecisions: [
        'Consensus reached on primary discussion items.',
        'Action items assigned to respective owners.',
        'Follow-up meeting scheduled for next week.',
      ],
      actionItems: [
        { title: 'Complete primary deliverable discussed in meeting', assignee: participants[0] || 'Team', priority: 'high', dueDate: 'This week' },
        { title: 'Send meeting notes to all attendees', assignee: participants[0] || 'Host', priority: 'medium', dueDate: 'Today' },
        { title: 'Schedule follow-up meeting', assignee: participants[0] || 'Host', priority: 'low', dueDate: 'Next week' },
      ],
      participants,
    });
  },

  // ── 2. Task Prioritization ────────────────────────────────────────────────
  prioritizeTasks: async (currentTasks) => {
    await delay(1500);
    const updatedTasks = currentTasks.map((t) => ({ ...t }));

    const hasOptimizationCard = updatedTasks.some((t) => t.title.includes('Context Window'));
    if (!hasOptimizationCard) {
      updatedTasks.unshift(
        new Task({
          id: 'ai-suggest-1',
          title: 'Refactor Context Window Logic',
          description: 'AI suggests restructuring the context window injection to save 15% on token usage.',
          status: 'to-do',
          category: 'Optimization',
          priority: 'high',
          isAiSuggested: true,
        })
      );
    }

    return updatedTasks.map((task) => {
      if (task.title.includes('Update LLM API Endpoints')) {
        return {
          ...task,
          priority: 'high',
          description: task.description + ' (AI priority elevated: legacy workflows depend on this endpoint upgrade).',
        };
      }
      return task;
    });
  },

  // ── 3. Workflow Generation ────────────────────────────────────────────────
  generateWorkflowFromPrompt: async (prompt) => {
    await delay(2000);
    const lc = prompt.toLowerCase();
    const nodes = [];
    const connections = [];

    if (lc.includes('email') || lc.includes('summarize') || lc.includes('kanban')) {
      nodes.push(
        new WorkflowNode({ id: 'node-trigger-1', type: 'trigger', name: 'Unread Emails', details: 'Filters: "Client Alpha"', subDetails: 'Mail Trigger', position: { x: 80, y: 160 } }),
        new WorkflowNode({ id: 'node-action-1', type: 'action', name: 'Summarize & Extract Tasks', details: 'Model: Gemini Pro', subDetails: 'AI Operation', position: { x: 520, y: 260 } }),
        new WorkflowNode({ id: 'node-output-1', type: 'output', name: 'Add to Kanban', details: 'Board: "Sprint Alpha-7"', subDetails: 'Output Action', position: { x: 960, y: 160 } })
      );
      connections.push(
        { from: 'node-trigger-1', to: 'node-action-1', active: true },
        { from: 'node-action-1', to: 'node-output-1', active: false }
      );
    } else {
      nodes.push(
        new WorkflowNode({ id: 'node-trigger-gen', type: 'trigger', name: 'Schedule Trigger', details: 'Interval: Every 24h', subDetails: 'Schedule', position: { x: 80, y: 160 } }),
        new WorkflowNode({ id: 'node-action-gen', type: 'action', name: 'Sentiment Analysis', details: 'Model: Gemini Flash', subDetails: 'AI Operation', position: { x: 520, y: 260 } }),
        new WorkflowNode({ id: 'node-output-gen', type: 'output', name: 'Slack Notification', details: 'Channel: #alerts', subDetails: 'Integration', position: { x: 960, y: 260 } })
      );
      connections.push(
        { from: 'node-trigger-gen', to: 'node-action-gen', active: true },
        { from: 'node-action-gen', to: 'node-output-gen', active: true }
      );
    }

    return { nodes, connections };
  },

  // ── 4. Chat Completion ───────────────────────────────────────────────────
  chatCompletion: async (userMessage) => {
    await delay(2500);
    const lc = userMessage.toLowerCase();

    if (lc.includes('summarize') || lc.includes('meeting')) {
      return new ChatMessage({
        sender: 'ai',
        text: 'Switch to the Meeting tab and paste your transcript — I\'ll extract a full summary, key decisions, and actionable tasks automatically.',
        suggestions: ['Open Meeting tab', 'Load sample transcript', 'Analyze current workflow'],
      });
    }

    if (lc.includes('report') || lc.includes('weekly')) {
      return new ChatMessage({
        sender: 'ai',
        text: 'Weekly productivity report compiled. Compute throughput has surged by 12% following AI workflow optimization. Active workflows are highly stable.',
        bullets: [
          'Upgraded priority on "Update LLM API Endpoints" due to backend dependencies.',
          'AI optimization suggestion: "Refactor Context Window Logic".',
        ],
        suggestions: ['Add optimization task to Kanban', 'Show workflow analytics'],
      });
    }

    if (lc.includes('prioritize') || lc.includes('optimize')) {
      return new ChatMessage({
        sender: 'ai',
        text: 'Running AI Prioritization on your Sprint board…',
        suggestions: ['Run AI Prioritization', 'Analyze current workflow'],
      });
    }

    return new ChatMessage({
      sender: 'ai',
      text: `I've received your request: "${userMessage}". I can help you summarize meeting transcripts, extract action items, generate workflows, or prioritize your Sprint board. What would you like to do?`,
      suggestions: ['Summarize a meeting', 'Analyze current workflow', 'Prioritize sprint tasks'],
    });
  },
};
