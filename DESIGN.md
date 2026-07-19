# AetherFlow Design Guidelines

This design document summarizes the branding, color palette, typography, layout rules, and key component designs for the AetherFlow productivity suite, extracted directly from the Stitch mockup "Nexus AI Productivity".

---

## 1. Brand & Style Aesthetics
- **Personality**: Cerebral, Precise, Empowering.
- **Theme**: Dark mode minimalism combined with frosted Glassmorphism accents.
- **Focus Indicators**: Active AI elements feature an ambient "Electric Blue" outer glow (`0px 0px 15px rgba(0, 209, 255, 0.2)`).

---

## 2. Color Palette

We utilize a strict dark mode palette designed to limit cognitive fatigue and make AI interactions pop.

| Token | Hex Value | Application |
| :--- | :--- | :--- |
| `background` / `surface` / `surface-dim` | `#121414` | The deep base canvas color |
| `primary` | `#a4e6ff` | Light cyan accent |
| `primary-container` | `#00d1ff` | **Electric Blue** - reserved for AI sparks, active tags, and primary CTAs |
| `secondary` | `#c8c6c5` | Neutral gray, used for normal status and details |
| `secondary-container` | `#474746` | Secondary container fill |
| `surface-container` | `#1e2020` | Sidebar and base navigation panel background |
| `surface-container-high` | `#282a2b` | Button hovers and elevated panel elements |
| `surface-container-highest` | `#333535` | Scrollbar thumbs and high contrast accents |
| `outline` | `#859399` | Secondary card boundaries and low-priority items |
| `outline-variant` | `#3c494e` | Subtle dividers and border lines |
| `on-background` / `on-surface` | `#e2e2e2` | Off-white text for primary headings and legibility |
| `on-surface-variant` | `#bbc9cf` | Muted text for secondary info, details, and metadata |

---

## 3. Typography

The typography system relies on **Inter** for readability in complex layouts and **Geist** for technical data.

- **Inter**: Headings, body copy, and UI actions.
  - `display-lg`: `48px`, font-weight 700, line-height `56px`, letter-spacing `-0.02em`
  - `headline-lg`: `32px`, font-weight 600, line-height `40px`, letter-spacing `-0.01em`
  - `body-md`: `16px`, font-weight 400, line-height `24px`
- **Geist**: Technical metadata, code snippets, tags.
  - `label-sm`: `12px`, font-weight 500, line-height `16px`, letter-spacing `0.05em`
  - `mono-code`: `14px`, font-weight 400, line-height `20px`

---

## 4. Layout & Rhythm
- **Grid**: 12-column grid on desktop, 24px margins, 20px card gap.
- **Rhythm**: Spacing scales on an 8px vertical rhythm.
- **Workflow Canvas**: Dot-matrix canvas grid (`radial-gradient(circle, #333535 1px, transparent 1px)` with `background-size: 24px 24px`).

---

## 5. Shape Roundedness
- **Standard Cards**: 16px radius (`rounded-2xl`).
- **Workflow Nodes**: 12px radius (`rounded-xl`).
- **Buttons & Inputs**: 8px radius (`rounded-lg`).
- **Pills / Status Tags**: Fully rounded (`rounded-full`).

---

## 6. Elevation & Depth
- **Level 0 (Base)**: `#121212` (pure canvas) / `#121414` (theme backdrop).
- **Level 1 (Cards & Sidebar)**: `#1E1E1E` or `#1e2020` with a `1px` border of `#2A2A2A` or `outline-variant/30`.
- **Level 2 (Modals & Popovers)**: `#252525` with `20px` backdrop blur (`glass-overlay`).
- **AI Glowing Elevation**: AI-highlighted components use an outer glow `box-shadow: 0px 0px 15px rgba(0, 209, 255, 0.2)`.
