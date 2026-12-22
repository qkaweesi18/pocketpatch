export type ModelRole = 'system' | 'user' | 'assistant';

export type ModelMessage = {
  role: ModelRole;
  content: string;
};

export type ProviderConfig = {
  baseUrl: string;
  model: string;
  apiKey?: string;
};

export type ProviderStatus = {
  connected: boolean;
  model?: string;
  detail: string;
};

export type StreamCallbacks = {
  onToken: (token: string) => void;
  onComplete?: () => void;
};

export interface ModelProvider {
  status(): Promise<ProviderStatus>;
  stream(messages: ModelMessage[], callbacks: StreamCallbacks, signal?: AbortSignal): Promise<void>;
}

function endpoint(baseUrl: string, path: string) {
  return `${baseUrl.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
}

function headers(apiKey?: string): HeadersInit {
  return {
    'Content-Type': 'application/json',
    ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
  };
}

/**
 * Browser adapter for llama.cpp's OpenAI-compatible server.
 * Keep this module transport-focused; agent permissions belong in the orchestrator.
 */
export class LlamaCppHttpProvider implements ModelProvider {
  constructor(private readonly config: ProviderConfig) {}

  async status(): Promise<ProviderStatus> {
    try {
      const response = await fetch(endpoint(this.config.baseUrl, '/models'), {
        headers: headers(this.config.apiKey),
      });
      if (!response.ok) return { connected: false, detail: `llama.cpp returned HTTP ${response.status}` };
      const payload = await response.json() as { data?: Array<{ id?: string }> };
      return {
        connected: true,
        model: payload.data?.[0]?.id ?? this.config.model,
        detail: 'Local llama.cpp server is reachable',
      };
    } catch (error) {
      return {
        connected: false,
        detail: error instanceof Error ? error.message : 'Unable to reach the local model server',
      };
    }
  }

  async stream(messages: ModelMessage[], callbacks: StreamCallbacks, signal?: AbortSignal): Promise<void> {
    const response = await fetch(endpoint(this.config.baseUrl, '/chat/completions'), {
      method: 'POST',
      headers: headers(this.config.apiKey),
      signal,
      body: JSON.stringify({
        model: this.config.model,
        messages,
        stream: true,
        temperature: 0.2,
      }),
    });

    if (!response.ok) throw new Error(`llama.cpp returned HTTP ${response.status}`);
    if (!response.body) throw new Error('llama.cpp response did not include a stream');

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    try {
      while (true) {
        const { value, done } = await reader.read();
        buffer += decoder.decode(value ?? new Uint8Array(), { stream: !done });
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';
        for (const event of events) {
          const data = event.split('\n').find((line) => line.startsWith('data:'))?.slice(5).trim();
          if (!data || data === '[DONE]') continue;
          const payload = JSON.parse(data) as { choices?: Array<{ delta?: { content?: string } }> };
          const token = payload.choices?.[0]?.delta?.content;
          if (token) callbacks.onToken(token);
        }
        if (done) break;
      }
    } finally {
      reader.releaseLock();
    }
    callbacks.onComplete?.();
  }
}

export function createLlamaProvider(): LlamaCppHttpProvider {
  return new LlamaCppHttpProvider({
    baseUrl: import.meta.env.VITE_LLAMA_BASE_URL ?? 'http://127.0.0.1:8080/v1',
    model: import.meta.env.VITE_LLAMA_MODEL ?? 'local-model',
    apiKey: import.meta.env.VITE_LLAMA_API_KEY,
  });
}
