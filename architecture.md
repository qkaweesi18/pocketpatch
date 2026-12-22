# PocketPatch Architecture & Design

## Product shape
PocketPatch is a browser-based, VS Code-inspired workspace for persistent project files, multi-file editing, an agentic task panel, tool activity, diffs, and approvals. The first milestone is local-first UI behavior; the model layer remains behind a provider boundary so a future llama.cpp HTTP endpoint or native Android binding can be attached without rewriting the workspace.

## Implementation
- React + TypeScript + Vite provide the browser shell.
- `src/App.tsx` owns the first vertical slice and keeps product state explicit.
- `src/lib/provider.ts` defines the transport-neutral model contract and the first llama.cpp HTTP adapter.
- `localStorage` persists the workspace files, open tabs, active file, and panel state.
- The editor is a textarea-backed code surface for this milestone; it is intentionally replaceable with Monaco Editor later.
- The future provider boundary is represented by the UI's `llama.cpp bridge` status and can later map to a local OpenAI-compatible endpoint or Android bridge.
- `public/manus-routes.json` declares the stable `/` route.
- `docs/llama-cpp-integration.md` records the staged browser-to-Android integration plan.

## Model integration direction

The browser milestone uses a typed `ModelProvider` boundary. The first real adapter targets llama.cpp's OpenAI-compatible `/v1/models` and `/v1/chat/completions` endpoints with streaming support. Agent orchestration, permissions, diffs, approvals, and workspace mutation remain application responsibilities; the provider only transports messages and tokens. The later Android app should implement the same conceptual contract over the official llama.cpp Android binding rather than coupling the browser UI directly to JNI.

## Design direction: Carbon command center

### Design movement
Industrial terminal hardware meets a modern IDE: dense, dark, tactile, and engineered for long coding sessions.

### Core principles
1. **Signal over decoration** — every surface carries workspace state or an action.
2. **Warm precision** — amber marks attention and approvals without turning the app into a warning dashboard.
3. **Layered command surfaces** — explorer, editor, terminal, and agent panel feel like instruments in one console.
4. **Visible agency** — tool calls, diffs, and approvals stay inspectable rather than disappearing behind chat bubbles.

### Color philosophy
The near-black navy shell reduces visual fatigue and creates a stable field for code. Graphite panels separate working regions without heavy borders. Amber is reserved for the user’s attention: active tabs, pending approvals, cursor-like highlights, and the brand mark. Muted cyan and green are used only for operational status so the interface reads like a calm control room rather than a gaming UI.

### Layout paradigm
A rail-and-console composition: a narrow activity rail anchors the left edge, a hierarchical explorer occupies the next band, the editor owns the central canvas, and the agent panel docks to the right as a review console. A terminal strip anchors the bottom. The composition is asymmetric by design, prioritizing the code surface while keeping agent evidence always available.

### Signature elements
- Amber “PP” command mark with a small pulse line.
- Thin amber active-tab rule and vertical status spine.
- Agent evidence cards that combine a numbered step, tool badge, and explicit approval buttons.

### Interaction philosophy
The interface should feel deliberate. Hover states reveal affordances, selection is high-contrast, and consequential agent actions are never implied: proposed edits are shown in a diff card and require approval before they touch the workspace. Undo remains adjacent to applied changes.

### Animation
Use short 140–220ms transitions for panel and tab state, with no perpetual motion except a restrained status pulse on active execution. Agent progress may use a slow shimmer on the current step, but avoid entrance theatrics that hide information or shift the code surface.

### Typography system
IBM Plex Mono is the primary voice for the developer workspace, with system sans fallback for compact labels where readability benefits. Uppercase micro-labels use 10–11px tracking; code and file paths use 12–14px mono; section titles use 13–16px semibold mono. The hierarchy is created with weight, tint, and spacing rather than large headline typography.

### Brand essence
**PocketPatch is a persistent, inspectable coding console for building with an agent from anywhere.** Personality: focused, transparent, adaptable.

### Brand voice
Microcopy is concise and operational. Buttons describe the next concrete action.
- “Review proposed patch”
- “Connect a local model when you’re ready”

### Wordmark & logo
The mark is a compact `PP` monogram drawn like two offset terminal brackets, paired with a tiny horizontal patch line. It should remain legible at activity-rail size and feel like a tool stamp rather than a marketing logo.

### Signature brand color
`#D6A84F` — PocketPatch Amber, used sparingly for attention, agency, and the active command line.
