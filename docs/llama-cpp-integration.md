# PocketPatch llama.cpp Integration Plan

## Goal

Connect PocketPatch to a local llama.cpp model without coupling the workspace UI to one inference implementation. The workspace should continue to work when the model is offline, and every model-generated file change must pass through the existing inspectable proposal and approval flow.

## Architecture decision

Use one provider contract for all model backends. The UI asks a provider to stream an assistant response; it does not know whether the response came from a local HTTP server, a future Android native binding, or another provider.

```text
Agent workspace
    |
    v
ModelProvider contract
    |
    +-- LlamaCppHttpProvider  -> http://127.0.0.1:8080/v1/chat/completions
    |
    +-- AndroidLlamaProvider  -> Kotlin/NDK binding and a native bridge
    |
    +-- MockProvider          -> deterministic UI development and tests
```

The first adapter is `LlamaCppHttpProvider` in `src/lib/provider.ts`. It targets llama.cpp’s OpenAI-compatible `/v1/chat/completions` endpoint and `/v1/models` health/model discovery endpoint. The browser adapter should send a short message history, a system instruction, workspace context, and explicit response-format instructions. It should consume streaming SSE data and expose token events to the agent panel.

## Stage 1 — browser HTTP adapter

1. Start llama.cpp locally with a small instruction-tuned GGUF model.
2. Keep the server on loopback during development.
3. Configure the exact browser origin with llama.cpp CORS when the Preview origin differs from the server origin.
4. Use `/v1/models` for a lightweight connection check and model label.
5. Use `/v1/chat/completions` with `stream: true` for incremental output.
6. Treat disconnects, malformed SSE, HTTP errors, and model-loading errors as provider states—not uncaught UI exceptions.
7. Store only non-sensitive endpoint preferences in browser storage. Never store API keys in the workspace files.

Recommended local environment variables are documented in `.env.example`:

- `VITE_LLAMA_BASE_URL` — for example `http://127.0.0.1:8080/v1`.
- `VITE_LLAMA_MODEL` — the model alias returned by `/v1/models` or configured with llama.cpp `--alias`.
- `VITE_LLAMA_API_KEY` — optional local development key; do not commit it.
- `VITE_LLAMA_USE_STREAMING` — enables incremental token handling.

## Stage 2 — structured agent loop

Do not allow raw model text to directly edit files. Add an agent orchestrator that turns model output into explicit events:

```text
user task
  -> context builder
  -> provider.stream()
  -> response parser
  -> proposed tool call(s)
  -> approval gate
  -> workspace mutation
  -> activity event + diff + undo snapshot
```

Start with a deliberately small tool vocabulary: `list_files`, `read_file`, `search_files`, `propose_edit`, and `run_check`. Every tool call should have an input schema, an activity record, and a visible result. `propose_edit` must create a diff rather than mutate the workspace. Only approval applies the change.

If llama.cpp function calling is used, keep the same safety rule: tool calls become PocketPatch proposals first. The model may suggest; the application owns permissions and mutation.

## Stage 3 — reliable context and persistence

Add a context builder that selects relevant files instead of sending the entire workspace on every request. Track token estimates, truncate gracefully, and show the user which files were included. Move from the current `localStorage` prototype to an IndexedDB-backed workspace when file sizes and history grow. Keep a workspace manifest, revision IDs, and undo records so a rejected or failed operation cannot partially apply.

## Stage 4 — Android native path

When the browser workflow is stable, create an Android shell with Kotlin and Jetpack Compose. Use the official `examples/llama.android` binding as the reference for reading GGUF metadata, obtaining an inference engine, loading an app-private model file, and collecting generated tokens through Kotlin `Flow`.

The native Android provider should implement the same conceptual contract as the browser provider. Its inputs are the same message/context objects; only transport and model lifecycle differ. Model files should be selected through Android’s document picker and copied into app-private storage. Loading, unloading, memory pressure, cancellation, and background execution must be explicit states in the UI.

A separate Android-native provider is preferable to making the browser UI talk directly to JNI. It keeps the web prototype exportable and lets the Android app optimize for device ABI, RAM, hardware acceleration, and lifecycle behavior.

## Stage 5 — security and operational hardening

- Bind local development servers to loopback unless LAN access is intentional.
- Require an API key whenever the llama.cpp server is reachable beyond the local device.
- Restrict CORS to known origins instead of using a broad wildcard in a shared environment.
- Do not enable llama.cpp built-in tools or shell tools until PocketPatch has its own approval and sandbox model; the official server documentation warns against enabling powerful tools in untrusted environments.
- Add request cancellation, timeouts, retry policy, and a visible offline state.
- Keep model prompts and tool outputs separate from user-controlled file content when assembling context.

## Definition of done for the first real connection

The first real integration is complete when a user can configure a local endpoint, see the provider become healthy, submit a task, watch streamed tokens, inspect a proposed file diff, approve or reject it, and undo an approved change. The app must remain usable with the server stopped and must never claim that a model action was applied when only a proposal was generated.

## Official references

- [llama.cpp README](https://github.com/ggml-org/llama.cpp)
- [llama.cpp server README](https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md)
- [llama.cpp Android guide](https://github.com/ggml-org/llama.cpp/blob/master/docs/android.md)
- [llama.cpp build guide](https://github.com/ggml-org/llama.cpp/blob/master/docs/build.md)
- [Android Studio](https://developer.android.com/studio)
- [Android Basics with Compose](https://developer.android.com/courses/android-basics-compose/course)
