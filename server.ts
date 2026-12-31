import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { containsSensitiveData } from './src/core/offlineEngine.ts';
import type { AiProviderId, WritingToolId } from './src/core/types.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function getProviderEnvStatus(): Record<AiProviderId, boolean> {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  return {
    gemini: Boolean(geminiKey && geminiKey !== 'MY_GEMINI_API_KEY'),
    groq: Boolean(process.env.GROQ_API_KEY?.trim()),
    openrouter: Boolean(process.env.OPENROUTER_API_KEY?.trim()),
    deepseek: Boolean(process.env.DEEPSEEK_API_KEY?.trim()),
    mistral: Boolean(process.env.MISTRAL_API_KEY?.trim()),
  };
}

const TOOL_INSTRUCTIONS: Record<WritingToolId, string> = {
  fix_grammar:
    'Fix all grammar, punctuation, and agreement mistakes in the user text while keeping the original language and meaning. Return only the corrected text.',
  fix_spelling:
    'Fix spelling and typographical errors only, preserving the user sentence structure and language. Return only the corrected text.',
  improve:
    'Improve clarity, flow, and natural phrasing while preserving the original language and intent. Return only the improved text.',
  professional:
    'Rewrite the text in a clear, polite, professional business tone in the same language. Return only the rewritten text.',
  friendly:
    'Rewrite the text in a warm, friendly, approachable conversational tone in the same language. Return only the rewritten text.',
  shorten:
    'Condense the text to be concise and direct while keeping all essential facts, in the same language. Return only the shortened text.',
  expand:
    'Expand the text slightly with helpful clarity and smooth transitions while staying faithful to the meaning, in the same language. Return only the expanded text.',
  translate:
    'Translate the text naturally and accurately into the requested target language. Return only the translation.',
  continue:
    'Continue writing 2-3 coherent, natural sentences that follow directly from the user text in the same language and tone. Return only the continuation.',
  explain:
    'Explain what the text means in clear, simple terms using the same language as the input (or concise bilingual clarity if technical).',
  smart_reply:
    'Provide 3 short, ready-to-send reply options separated by blank lines, matching the language and context of the incoming message.',
  clean_text:
    'Clean up messy whitespace, broken line wraps, duplicate punctuation, and formatting noise while keeping the exact wording and language. Return only the cleaned text.',
};

async function runGeminiWritingTool(params: {
  tool: WritingToolId;
  text: string;
  targetLanguage?: string;
  model?: string;
}): Promise<string> {
  const ai = getGeminiClient();
  if (!ai) {
    throw new Error(
      'GEMINI_API_KEY is not configured in server secrets. Configure it in Settings > Secrets to enable Gemini AI tools.'
    );
  }

  const allowedModels = new Set(['gemini-helium', 'gemini-3.5-flash-lite']);
  const selectedModel =
    params.model && allowedModels.has(params.model) ? params.model : 'gemini-helium';

  let instruction = TOOL_INSTRUCTIONS[params.tool];
  if (params.tool === 'translate' && params.targetLanguage) {
    instruction += ` Target language: ${params.targetLanguage}.`;
  }

  const interaction = await ai.interactions.create({
    model: selectedModel,
    input: params.text,
    system_instruction: instruction,
    store: false,
  });

  const output = interaction.output_text?.trim();
  if (!output) {
    throw new Error('The model returned an empty response.');
  }
  return output;
}

async function runOpenAiCompatibleProvider(params: {
  provider: Exclude<AiProviderId, 'gemini'>;
  model: string;
  tool: WritingToolId;
  text: string;
  targetLanguage?: string;
}): Promise<string> {
  const configMap: Record<
    Exclude<AiProviderId, 'gemini'>,
    { url: string; envKey: string }
  > = {
    groq: {
      url: 'https://api.groq.com/openai/v1/chat/completions',
      envKey: 'GROQ_API_KEY',
    },
    openrouter: {
      url: 'https://openrouter.ai/api/v1/chat/completions',
      envKey: 'OPENROUTER_API_KEY',
    },
    deepseek: {
      url: 'https://api.deepseek.com/v1/chat/completions',
      envKey: 'DEEPSEEK_API_KEY',
    },
    mistral: {
      url: 'https://api.mistral.ai/v1/chat/completions',
      envKey: 'MISTRAL_API_KEY',
    },
  };

  const cfg = configMap[params.provider];
  const apiKey = process.env[cfg.envKey]?.trim();
  if (!apiKey) {
    throw new Error(`${params.provider.toUpperCase()} server secret (${cfg.envKey}) is not configured.`);
  }

  let instruction = TOOL_INSTRUCTIONS[params.tool];
  if (params.tool === 'translate' && params.targetLanguage) {
    instruction += ` Target language: ${params.targetLanguage}.`;
  }

  const res = await fetch(cfg.url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: params.model,
      messages: [
        { role: 'system', content: instruction },
        { role: 'user', content: params.text },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`${params.provider} HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) {
    throw new Error(`${params.provider} returned an empty response.`);
  }
  return content;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  // Статус серверных AI-провайдеров (без передачи ключей на клиент)
  app.get('/api/providers/status', (_req, res) => {
    const envStatus = getProviderEnvStatus();
    res.json({
      providers: envStatus,
      checkedAt: new Date().toISOString(),
    });
  });

  // Проверка подключения выбранного провайдера
  app.post('/api/providers/test', async (req, res) => {
    const { provider, model } = req.body as {
      provider?: AiProviderId;
      model?: string;
    };
    const started = Date.now();
    try {
      if (!provider || provider === 'gemini') {
        const ai = getGeminiClient();
        if (!ai) {
          return res.status(400).json({
            ok: false,
            status: 'unconfigured',
            error: 'GEMINI_API_KEY is not configured in server secrets.',
          });
        }
        const ping = await ai.interactions.create({
          model: model === 'gemini-3.5-flash-lite' ? 'gemini-3.5-flash-lite' : 'gemini-helium',
          input: 'Reply with OK.',
          store: false,
        });
        return res.json({
          ok: Boolean(ping.output_text),
          status: 'ready',
          latencyMs: Date.now() - started,
        });
      }

      const out = await runOpenAiCompatibleProvider({
        provider,
        model: model || 'default',
        tool: 'clean_text',
        text: 'OK',
      });
      return res.json({
        ok: Boolean(out),
        status: 'ready',
        latencyMs: Date.now() - started,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Connection failed';
      const isRateLimit = /429|RESOURCE_EXHAUSTED|rate/i.test(message);
      return res.status(isRateLimit ? 429 : 400).json({
        ok: false,
        status: isRateLimit ? 'rate_limited' : 'error',
        error: message,
        latencyMs: Date.now() - started,
      });
    }
  });

  // Выполнение одного из 12 инструментов письма при явном согласии пользователя
  app.post('/api/ai/writing-tool', async (req, res) => {
    const {
      tool,
      text,
      targetLanguage,
      primaryProvider = 'gemini',
      backupProviders = [],
      autoFallback = true,
      model,
      explicitConsent,
    } = req.body as {
      tool?: WritingToolId;
      text?: string;
      targetLanguage?: string;
      primaryProvider?: AiProviderId;
      backupProviders?: AiProviderId[];
      autoFallback?: boolean;
      model?: string;
      explicitConsent?: boolean;
    };

    if (!explicitConsent) {
      return res.status(403).json({
        error: 'Explicit user consent is required before sending text to an AI provider.',
      });
    }

    if (!tool || !(tool in TOOL_INSTRUCTIONS)) {
      return res.status(400).json({ error: 'Unknown writing tool requested.' });
    }

    if (!text || !text.trim()) {
      return res.status(400).json({ error: 'Text input cannot be empty.' });
    }

    // Жёсткая защита от отправки паролей, номеров карт и секретов
    if (containsSensitiveData(text)) {
      return res.status(422).json({
        error:
          'Blocked by sensitive-field guard: passwords, card numbers, and secrets are never sent to AI providers.',
      });
    }

    const candidates: AiProviderId[] = [primaryProvider];
    if (autoFallback) {
      for (const b of backupProviders) {
        if (!candidates.includes(b)) candidates.push(b);
      }
    }

    const errors: string[] = [];
    for (const provider of candidates) {
      try {
        const result =
          provider === 'gemini'
            ? await runGeminiWritingTool({
                tool,
                text,
                targetLanguage,
                model: primaryProvider === 'gemini' ? model : 'gemini-helium',
              })
            : await runOpenAiCompatibleProvider({
                provider,
                model: model || 'default',
                tool,
                text,
                targetLanguage,
              });

        return res.json({
          result,
          usedProvider: provider,
          fallbackTriggered: provider !== primaryProvider,
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        errors.push(`${provider}: ${msg}`);
      }
    }

    const combined = errors.join(' | ');
    const isRateLimit = /429|RESOURCE_EXHAUSTED|rate/i.test(combined);
    return res.status(isRateLimit ? 429 : 502).json({
      error: combined || 'No configured AI provider was able to process the request.',
    });
  });

  // Dev Vite middleware vs Production static dist
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`WORDLY server running at http://localhost:${PORT}`);
  });
}

startServer();
