/**
 * Domain Models - AetherFlow Productivity Suite (v2 - Pivot)
 */

export class Task {
  constructor({
    id,
    title,
    description = '',
    status = 'to-do',
    category = 'General',
    priority = 'medium',
    isAiSuggested = false,
    fromMeeting = false,
    progress = 0,
    commentsCount = 0,
    attachmentsCount = 0,
    assignee = '',
    assigneeAvatar = '',
    dueDate = ''
  }) {
    this.id = id || Math.random().toString(36).substring(2, 9);
    this.title = title;
    this.description = description;
    this.status = status;
    this.category = category;
    this.priority = priority;
    this.isAiSuggested = isAiSuggested;
    this.fromMeeting = fromMeeting;
    this.progress = progress;
    this.commentsCount = commentsCount;
    this.attachmentsCount = attachmentsCount;
    this.assignee = assignee;
    this.assigneeAvatar = assigneeAvatar;
    this.dueDate = dueDate;
  }
}

export class WorkflowNode {
  constructor({
    id,
    type,
    name,
    details = '',
    subDetails = '',
    position = { x: 100, y: 100 }
  }) {
    this.id = id || Math.random().toString(36).substring(2, 9);
    this.type = type;
    this.name = name;
    this.details = details;
    this.subDetails = subDetails;
    this.position = position;
  }
}

export class ChatMessage {
  constructor({
    id,
    sender,
    text,
    timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    isAiGenerating = false,
    suggestions = [],
    bullets = [],
    meetingData = null
  }) {
    this.id = id || Math.random().toString(36).substring(2, 9);
    this.sender = sender;
    this.text = text;
    this.timestamp = timestamp;
    this.isAiGenerating = isAiGenerating;
    this.suggestions = suggestions;
    this.bullets = bullets;
    this.meetingData = meetingData;
  }
}

// NEW: Meeting feature models

export class MeetingTranscript {
  constructor({
    id,
    title = 'Untitled Meeting',
    rawText = '',
    createdAt = new Date()
  }) {
    this.id = id || Math.random().toString(36).substring(2, 9);
    this.title = title;
    this.rawText = rawText;
    this.createdAt = createdAt;
  }
}

export class MeetingSummary {
  constructor({
    id,
    transcriptId,
    summary = '',
    keyDecisions = [],
    actionItems = [],
    participants = [],
    createdAt = new Date()
  }) {
    this.id = id || Math.random().toString(36).substring(2, 9);
    this.transcriptId = transcriptId;
    this.summary = summary;
    this.keyDecisions = keyDecisions;
    this.actionItems = actionItems;
    this.participants = participants;
    this.createdAt = createdAt;
  }
}
