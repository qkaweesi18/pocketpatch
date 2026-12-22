# PocketPatch

PocketPatch is a browser-based, VS Code-inspired workspace for persistent project files, multi-tab editing, agent tasks, tool activity, diffs, and approvals. The current milestone is intentionally local-first: the interface works without an AI provider, and workspace files persist in the browser with `localStorage`.

## Current status

The interface is ready for continuous development. It includes a nested project explorer, editable tabs, a terminal/output panel, a simulated agent workflow, an activity timeline, a diff review surface, approval/rejection controls, undo, project search, and a command palette.

The llama.cpp connection is prepared but not enabled by default. The typed adapter lives in `src/lib/provider.ts`; the UI remains usable when no local model server is running.

## Prerequisites

Install these before running the project locally:

- Git: <https://git-scm.com/downloads>
- Node.js 20 or newer: <https://nodejs.org/en/download>
- pnpm: <https://pnpm.io/installation>
- A modern browser such as Chrome, Edge, Firefox, or Safari.

Check the tools:

```bash
node --version
pnpm --version
git --version
```

## Run PocketPatch locally

Clone the repository, enter the project, install dependencies, and start the Vite development server:

```bash
git clone <your-repository-url> pocketpatch
cd pocketpatch
pnpm install
pnpm dev
```

Open <http://localhost:3000>.

The development server listens on port 3000. If you want a different port, update the `dev` script in `package.json` or pass a Vite port override.

## Build and preview the production bundle

```bash
pnpm build
pnpm preview
```

The production files are written to `dist/`. `dist/` and `node_modules/` are intentionally ignored by Git, so do not export those folders as source files.

## Exporting the project

The safest export is the Git repository itself. Commit your changes, then push to GitHub or another Git remote:

```bash
git add .
git commit -m "Describe the change"
git remote add origin <your-repository-url>
git push -u origin main
```

You can also create a source archive after building:

```bash
git archive --format=zip --output=pocketpatch-source.zip HEAD
```

The archive contains the source, lockfile, documentation, and public assets, but not installed dependencies or generated `dist/` output.

## Optional llama.cpp development setup

The recommended first integration uses llama.cpp’s OpenAI-compatible HTTP server. Install llama.cpp using its official instructions, then start a local model server. A current quick-start shape is:

```bash
llama serve -hf ggml-org/Qwen3.5-0.8B-GGUF
```

For a manually downloaded GGUF model, use the server binary and point it at the model file. Keep the server bound to `127.0.0.1` while developing locally. If the browser is served from a different origin, configure llama.cpp CORS for that exact origin rather than exposing a permissive server on a network interface.

Create a local environment file when you are ready to connect the adapter:

```bash
cp .env.example .env.local
```

Then set the base URL and model name in `.env.local`. Restart Vite after changing environment variables. Do not commit `.env.local` or API keys.

## Project structure

- `src/main.tsx` — current interactive workspace shell.
- `src/styles.css` — Carbon command center visual system.
- `src/lib/provider.ts` — typed model-provider contract and llama.cpp HTTP adapter.
- `public/manus-routes.json` — stable route manifest.
- `architecture.md` — design and architecture decisions.
- `requirements.md` — product requirements and constraints.
- `docs/llama-cpp-integration.md` — staged integration plan.
- `app.config.ts` and `public/pocketpatch.png` — project branding metadata and mark.

## Development workflow

Make one small change at a time, run `pnpm build`, and open the Preview or `http://localhost:3000` to inspect the result. Keep agent actions inspectable: proposed file changes should remain reviewable before being applied. When replacing the textarea editor with Monaco Editor, preserve the same provider, persistence, diff, and approval boundaries.

## Official references

- React: <https://react.dev/learn>
- Vite: <https://vite.dev/guide/>
- TypeScript: <https://www.typescriptlang.org/docs/handbook/intro.html>
- Monaco Editor: <https://github.com/microsoft/monaco-editor>
- llama.cpp: <https://github.com/ggml-org/llama.cpp>
- llama.cpp server API: <https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md>
- llama.cpp Android guide: <https://github.com/ggml-org/llama.cpp/blob/master/docs/android.md>
