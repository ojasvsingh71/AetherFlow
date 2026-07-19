# AetherFlow

AetherFlow is a polished GenAI productivity prototype built for a hackathon demo. It showcases a futuristic, dark-mode experience for turning meeting transcripts into structured summaries, actionable tasks, and workflow automations.

The experience is intentionally product-like: users can paste a transcript, generate AI summaries and action items, push tasks to a sprint board, and explore automation workflows from a single interface.

## What this prototype does

- Meeting Intelligence: paste or upload a transcript and generate a summary with key decisions and action items
- Golden-path workflow: transcript → summary → extracted tasks → sprint board
- AI Assistant drawer: conversational support for workflow generation, prioritization, and task creation
- Sprint board: drag-and-drop task management with AI-suggested items
- Workflow builder: visual canvas for drafting automation flows
- Design system polish: dark UI, neon highlights, glassmorphism, and consistent component styling

## Tech stack

- React 19
- Vite 8
- Tailwind CSS 4
- Zustand for state management
- Oxlint for linting

## Project structure

```text
src/
  App.jsx
  index.css
  domain/              # domain models
  infrastructure/      # AI service/mock integrations
  presentation/
    components/        # sidebar, topbar, shared UI
    state/             # Zustand store
    views/             # meeting, kanban, workflow, assistant views
```

## Getting started

### Prerequisites

- Node.js 18+
- npm

### Install dependencies

```bash
npm install
```

### Run locally

```bash
npm run dev
```

Then open the local Vite URL shown in the terminal.

## Available scripts

```bash
npm run dev      # start the local development server
npm run build    # create a production build
npm run lint     # run Oxlint checks
npm run preview  # preview the production build locally
```

## Demo flow

1. Open the Meeting view.
2. Paste a transcript or load the sample transcript.
3. Generate the AI summary.
4. Review key decisions and action items.
5. Push action items into the sprint board.
6. Explore the Tasks and Workflows views to see the broader assistant experience.

## Notes

- This is a functional prototype, not a production backend integration.
- The AI experience is currently simulated through the service layer in `src/infrastructure/services/aiService.js` for fast, reliable demos.
- The UI is designed to match the supplied design language in `DESIGN.md` with dark themes, neon accents, and glass-like surfaces.

## Future direction

The next logical evolution would be to replace the mock AI service with live LLM API calls, add persistence for transcripts and tasks, and introduce richer collaboration and analytics experiences.
