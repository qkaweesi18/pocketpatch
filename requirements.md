# PocketPatch Requirements

## First milestone
Build a browser-based interface prototype that resembles a VS Code-style coding workspace and is useful before any model is attached.

## Required interface capabilities
- Persistent browser-based project workspace with sample files and local state.
- Nested file explorer with file selection and a visible project tree.
- Multi-tab editor with editable code content.
- Agent workspace with task composer, simulated planning, progress, and completion states.
- Tool activity timeline for reads, edits, tests, and command results.
- Diff viewer for proposed changes before they are applied.
- Approval flow with approve, reject, and undo controls.
- Project search and command-palette affordance.
- Responsive desktop and tablet-friendly dark developer interface.

## Model integration boundary
The first milestone must not claim that local inference is connected. Keep model state and provider language abstract so a future llama.cpp GGUF/HTTP or native Android integration can be added later.

## Persistence
Workspace files, open tabs, the active file, and relevant UI state should survive a browser refresh using local browser persistence. There is no server/database requirement for this milestone.

## Product constraints
- Use the approved Carbon command center direction: dark, dense, amber accents, monospace developer typography.
- Prefer inspectable UI state over hidden automation.
- Keep implementation modular enough to replace the textarea editor with Monaco Editor later.

## Export and model roadmap

- The repository must include a complete local setup README with Node.js, pnpm, development, build, and export instructions.
- The provider boundary must support a future llama.cpp HTTP adapter without making the interface unusable when the server is offline.
- Streaming model output should be visible as incremental tokens, while file mutations remain proposals until the user approves them.
- The later Android implementation should use the same provider concepts over llama.cpp's Android binding, with model lifecycle and device constraints handled natively.
