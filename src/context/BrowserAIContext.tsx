import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { BrowserAI as BrowserAIClass } from '@browserai/browserai';

export interface BrowserAIModelOption {
  id: string;
  category: 'Text Generation' | 'Speech' | 'Embedding' | 'Multimodal';
  description: string;
  bestFor: string;
  memory: string;
  comingSoon?: boolean;
}

export const SUPPORTED_MODELS: BrowserAIModelOption[] = [
  // Text Generation
  { id: 'smollm2-135m-instruct', category: 'Text Generation', description: '135M parameters', bestFor: 'Quick tasks, Getting started', memory: '78MB' },
  { id: 'smollm2-360m-instruct', category: 'Text Generation', description: '360M parameters', bestFor: 'Balanced performance', memory: '210MB' },
  { id: 'smollm2-1.7b-instruct', category: 'Text Generation', description: '1.7B parameters', bestFor: 'Better comprehension', memory: '1GB' },
  { id: 'llama-3.2-1b-instruct', category: 'Text Generation', description: '1B parameters', bestFor: 'General purpose', memory: '712MB' },
  { id: 'hermes-llama-3.2-3b', category: 'Text Generation', description: '3B parameters', bestFor: 'General purpose', memory: '1.76GB' },
  { id: 'llama-3.2-3b-instruct', category: 'Text Generation', description: '3B parameters', bestFor: 'General purpose', memory: '1.76GB' },
  { id: 'qwen2.5-0.5b-instruct', category: 'Text Generation', description: '500M parameters', bestFor: 'Efficient inference', memory: '278MB' },
  { id: 'qwen2.5-1.5b-instruct', category: 'Text Generation', description: '1.5B parameters', bestFor: 'Better reasoning', memory: '868MB' },
  { id: 'qwen2.5-3b-instruct', category: 'Text Generation', description: '3B parameters', bestFor: 'Better reasoning', memory: '1.7GB' },
  { id: 'gemma-3-1b-it', category: 'Text Generation', description: '1B parameters', bestFor: 'Compact Google model', memory: '1GB' },
  { id: 'gemma-2b-it', category: 'Text Generation', description: '2B parameters', bestFor: 'Advanced tasks', memory: '1.44GB' },
  { id: 'phi-3.5-mini-instruct', category: 'Text Generation', description: 'Compact model', bestFor: 'Quick responses', memory: '2.1GB' },
  { id: 'tinyllama-1.1b-chat-v0.4', category: 'Text Generation', description: '1.1B parameters', bestFor: 'Chat interactions', memory: '800MB' },
  { id: 'qwen3-0.6b', category: 'Text Generation', description: '600M parameters', bestFor: 'Fast reasoning', memory: '450MB' },
  { id: 'qwen3-1.7b', category: 'Text Generation', description: '1.7B parameters', bestFor: 'Balanced reasoning', memory: '1.1GB' },
  { id: 'deepseek-r1-distill-qwen-1.5b', category: 'Text Generation', description: '1.5B parameters', bestFor: 'Step-by-step reasoning', memory: '950MB' },
  { id: 'deepseek-r1-distill-qwen-7b', category: 'Text Generation', description: '7B parameters', bestFor: 'General purpose', memory: '4.18GB' },
  { id: 'deepseek-r1-distill-llama-8b', category: 'Text Generation', description: '8B parameters', bestFor: 'General purpose', memory: '4.41GB' },
  // Speech
  { id: 'whisper-tiny-en', category: 'Speech', description: 'Speech Recognition', bestFor: 'English transcription', memory: '256MB' },
  { id: 'whisper-base-all', category: 'Speech', description: 'Speech Recognition', bestFor: 'Multi-language transcription', memory: '512MB' },
  { id: 'whisper-small-all', category: 'Speech', description: 'Speech Recognition', bestFor: 'Improved accuracy', memory: '1GB' },
  { id: 'kokoro-tts', category: 'Speech', description: 'Text-to-Speech', bestFor: 'Natural speech synthesis', memory: '512MB' },
  // Embeddings
  { id: 'snowflake-arctic-embed-s-b4', category: 'Embedding', description: 'Small batch-4', bestFor: 'Efficient embeddings', memory: '128MB' },
  { id: 'snowflake-arctic-embed-m-b4', category: 'Embedding', description: 'Medium batch-4', bestFor: 'Better quality embeddings', memory: '256MB' },
  // Multimodal (Coming Soon)
  { id: 'janus-1.3b', category: 'Multimodal', description: '1.3B parameters', bestFor: 'Vision-language tasks', memory: '1GB', comingSoon: true },
];

export const MODEL_GROUPS: Array<{ label: string; category: BrowserAIModelOption['category'] }> = [
  { label: 'Text Generation Models', category: 'Text Generation' },
  { label: 'Speech Models', category: 'Speech' },
  { label: 'Embedding Models', category: 'Embedding' },
  { label: 'Multimodal Models (Coming Soon)', category: 'Multimodal' },
];

export interface BrowserAIMappedError {
  error: string;
  cause: string;
  solution: string;
  rawMessage?: string;
}

export const BROWSER_AI_ERROR_GUIDE: BrowserAIMappedError[] = [
  {
    error: 'WebGPU not available',
    cause: "Browser doesn't support WebGPU",
    solution: 'Switch to Chrome/Edge Canary',
  },
  {
    error: 'Out of memory',
    cause: 'Model too large for available RAM',
    solution: 'Use smaller model or enable quantization',
  },
  {
    error: 'Model download failed',
    cause: 'Network issues',
    solution: 'Check connection and retry',
  },
  {
    error: 'Generation timeout',
    cause: 'Processing taking too long',
    solution: 'Reduce context size or batch size',
  },
];

export function mapBrowserAIError(err: unknown): BrowserAIMappedError {
  const rawMessage = err instanceof Error ? err.message : String(err ?? 'Unknown error');
  const lower = rawMessage.toLowerCase();

  if (
    lower.includes('webgpu') ||
    lower.includes('navigator.gpu') ||
    lower.includes('gpu adapter') ||
    lower.includes('requestadapter') ||
    lower.includes('shader-f16') ||
    lower.includes('not supported') && lower.includes('gpu')
  ) {
    return {
      ...BROWSER_AI_ERROR_GUIDE[0],
      rawMessage,
    };
  }

  if (
    lower.includes('out of memory') ||
    lower.includes('oom') ||
    lower.includes('allocation failed') ||
    lower.includes('memory limit') ||
    lower.includes('rangeerror') ||
    lower.includes('device lost') ||
    lower.includes('vram')
  ) {
    return {
      ...BROWSER_AI_ERROR_GUIDE[1],
      rawMessage,
    };
  }

  if (
    lower.includes('timeout') ||
    lower.includes('timed out') ||
    lower.includes('abort')
  ) {
    return {
      ...BROWSER_AI_ERROR_GUIDE[3],
      rawMessage,
    };
  }

  if (
    lower.includes('download') ||
    lower.includes('failed to fetch') ||
    lower.includes('networkerror') ||
    lower.includes('network') ||
    lower.includes('http ') ||
    lower.includes('status 4') ||
    lower.includes('status 5') ||
    lower.includes('load failed') ||
    lower.includes('worker initialization')
  ) {
    return {
      ...BROWSER_AI_ERROR_GUIDE[2],
      rawMessage,
    };
  }

  return {
    error: 'Model operation failed',
    cause: rawMessage || 'Unexpected browser runtime error',
    solution: 'Try a smaller model, check your connection, and retry',
    rawMessage,
  };
}

export type GpuStatus = 'checking' | 'supported' | 'unavailable';

export interface TextGenerationOptions {
  useWorker?: boolean;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  systemPrompt?: string;
  timeoutMs?: number;
}

export interface TextGenerationResult {
  text: string;
  modelId: string;
  usedWorker: boolean;
  durationMs: number;
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  };
}

interface BrowserAIContextValue {
  gpuStatus: GpuStatus;
  selectedModelId: string;
  setSelectedModelId: (modelId: string) => void;
  selectedModel: BrowserAIModelOption;
  loadedModelId: string | null;
  loadedWithWorker: boolean;
  useWorker: boolean;
  setUseWorker: (enabled: boolean) => void;
  isLoading: boolean;
  isGenerating: boolean;
  progress: number;
  progressText: string;
  loadAttempt: number;
  maxAttempts: number;
  error: BrowserAIMappedError | null;
  clearError: () => void;
  loadModelWithRetry: (
    modelId?: string,
    maxAttempts?: number,
    options?: { useWorker?: boolean }
  ) => Promise<void>;
  unloadModel: () => void;
  generateText: (
    prompt: string,
    options?: TextGenerationOptions
  ) => Promise<TextGenerationResult>;
}

const DEFAULT_MODEL_ID = 'llama-3.2-1b-instruct';
const DEFAULT_MAX_ATTEMPTS = 3;
const DEFAULT_GENERATION_TIMEOUT_MS = 120_000;

const BrowserAIContext = createContext<BrowserAIContextValue | null>(null);

function normalizeProgress(payload: unknown): { progress: number; text?: string } {
  if (typeof payload === 'number' && Number.isFinite(payload)) {
    const scaled = payload <= 1 && payload > 0 ? payload * 100 : payload;
    return { progress: Math.max(0, Math.min(100, Math.round(scaled))) };
  }

  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>;
    const rawProgress = typeof record.progress === 'number' ? record.progress : undefined;
    const text =
      typeof record.text === 'string'
        ? record.text
        : typeof record.status === 'string'
          ? record.file
            ? `${record.status}: ${String(record.file)}`
            : record.status
          : undefined;

    if (rawProgress !== undefined && Number.isFinite(rawProgress)) {
      // WebLLM reports 0..1 while Transformers.js/ONNX can report 0..100
      const scaled =
        rawProgress >= 0 && rawProgress <= 1 && (typeof record.text === 'string' || rawProgress < 1)
          ? rawProgress * 100
          : rawProgress;
      return {
        progress: Math.max(0, Math.min(100, Math.round(scaled))),
        text,
      };
    }

    return { progress: 0, text };
  }

  return { progress: 0 };
}

function extractGeneratedText(response: unknown): {
  text: string;
  usage?: TextGenerationResult['usage'];
} {
  if (typeof response === 'string') {
    return { text: response };
  }

  if (response && typeof response === 'object') {
    const record = response as {
      choices?: Array<{ message?: { content?: unknown }; text?: unknown }>;
      usage?: {
        prompt_tokens?: number;
        completion_tokens?: number;
        total_tokens?: number;
      };
    };

    const firstChoice = record.choices?.[0];
    const content = firstChoice?.message?.content ?? firstChoice?.text;
    const text = typeof content === 'string' ? content : JSON.stringify(response, null, 2);

    const usage = record.usage
      ? {
          promptTokens: record.usage.prompt_tokens,
          completionTokens: record.usage.completion_tokens,
          totalTokens: record.usage.total_tokens,
        }
      : undefined;

    return { text, usage };
  }

  return { text: String(response ?? '') };
}

function hasWebGPUSupport(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    'gpu' in navigator &&
    Boolean((navigator as Navigator & { gpu?: unknown }).gpu)
  );
}

export function BrowserAIProvider({ children }: { children: ReactNode }) {
  const browserAIRef = useRef<BrowserAIClass | null>(null);
  const [gpuStatus, setGpuStatus] = useState<GpuStatus>('checking');
  const [selectedModelId, setSelectedModelId] = useState<string>(DEFAULT_MODEL_ID);
  const [loadedModelId, setLoadedModelId] = useState<string | null>(null);
  const [loadedWithWorker, setLoadedWithWorker] = useState(false);
  const [useWorker, setUseWorker] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressText, setProgressText] = useState('');
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [maxAttempts, setMaxAttempts] = useState(DEFAULT_MAX_ATTEMPTS);
  const [error, setError] = useState<BrowserAIMappedError | null>(null);

  useEffect(() => {
    setGpuStatus(hasWebGPUSupport() ? 'supported' : 'unavailable');
  }, []);

  useEffect(() => {
    return () => {
      if (browserAIRef.current) {
        try {
          browserAIRef.current.dispose();
        } catch {
          // Ignore disposal errors during unmount
        }
        browserAIRef.current = null;
      }
    };
  }, []);

  const selectedModel = useMemo(
    () => SUPPORTED_MODELS.find((m) => m.id === selectedModelId) ?? SUPPORTED_MODELS[0],
    [selectedModelId]
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const getInstance = useCallback(async () => {
    if (!browserAIRef.current) {
      const { BrowserAI } = await import('@browserai/browserai');
      browserAIRef.current = new BrowserAI();
    }
    return browserAIRef.current;
  }, []);

  const loadModelWithRetry = useCallback(
    async (
      modelId?: string,
      attempts: number = DEFAULT_MAX_ATTEMPTS,
      options?: { useWorker?: boolean }
    ) => {
      const targetModelId = modelId ?? selectedModelId;
      const shouldUseWorker = options?.useWorker ?? useWorker;

      // Check WebGPU support before downloading anything
      if (!hasWebGPUSupport()) {
        console.error('WebGPU not supported - please use a compatible browser');
        const mapped = mapBrowserAIError(new Error('WebGPU not available'));
        setGpuStatus('unavailable');
        setError(mapped);
        throw new Error(mapped.error);
      }

      setError(null);
      setIsLoading(true);
      setProgress(0);
      setProgressText(`Preparing ${targetModelId}...`);
      setLoadAttempt(1);
      setMaxAttempts(attempts);

      let lastMappedError: BrowserAIMappedError | null = null;

      try {
        const browserAI = await getInstance();

        for (let i = 0; i < attempts; i++) {
          setLoadAttempt(i + 1);
          try {
            if (i > 0) {
              setProgress(0);
              setProgressText(`Retrying ${targetModelId} (attempt ${i + 1} of ${attempts})...`);
            }

            await browserAI.loadModel(targetModelId, {
              useWorker: shouldUseWorker,
              onProgress: (p: unknown) => {
                const normalized = normalizeProgress(p);
                setProgress(normalized.progress);
                if (normalized.text) {
                  setProgressText(normalized.text);
                } else {
                  setProgressText(`Loading ${targetModelId}: ${normalized.progress}%`);
                }
              },
            });

            setProgress(100);
            setProgressText(`${targetModelId} loaded and ready.`);
            setLoadedModelId(targetModelId);
            setLoadedWithWorker(shouldUseWorker);
            setSelectedModelId(targetModelId);
            return;
          } catch (attemptErr) {
            lastMappedError = mapBrowserAIError(attemptErr);
            console.warn(
              `Attempt ${i + 1} failed (${lastMappedError.error}), ${i + 1 < attempts ? 'retrying...' : 'no retries left.'}`,
              attemptErr
            );

            // Don't retry if WebGPU hardware support is missing
            if (lastMappedError.error === 'WebGPU not available') {
              break;
            }
          }
        }

        const finalError = lastMappedError ?? {
          error: 'Model download failed',
          cause: 'Failed to load model',
          solution: 'Check connection and retry',
        };
        setError(finalError);
        setProgressText(`Failed to load ${targetModelId}.`);
        throw new Error(finalError.error);
      } finally {
        setIsLoading(false);
      }
    },
    [getInstance, selectedModelId, useWorker]
  );

  const unloadModel = useCallback(() => {
    if (browserAIRef.current) {
      try {
        browserAIRef.current.dispose();
      } catch {
        // Ignore dispose failures
      }
      browserAIRef.current = null;
    }
    setLoadedModelId(null);
    setLoadedWithWorker(false);
    setProgress(0);
    setProgressText('');
    setLoadAttempt(0);
    setError(null);
  }, []);

  const generateText = useCallback(
    async (
      prompt: string,
      options: TextGenerationOptions = {}
    ): Promise<TextGenerationResult> => {
      const trimmedPrompt = prompt.trim();
      if (!trimmedPrompt) {
        throw new Error('Please enter a prompt first.');
      }

      if (!hasWebGPUSupport()) {
        console.error('WebGPU not supported - please use a compatible browser');
        const mapped = mapBrowserAIError(new Error('WebGPU not available'));
        setGpuStatus('unavailable');
        setError(mapped);
        throw new Error(mapped.error);
      }

      const targetUseWorker = options.useWorker ?? useWorker;
      const targetModelId = selectedModelId;

      setError(null);

      // Load or reload if model or worker mode differs
      if (loadedModelId !== targetModelId || loadedWithWorker !== targetUseWorker) {
        await loadModelWithRetry(targetModelId, DEFAULT_MAX_ATTEMPTS, {
          useWorker: targetUseWorker,
        });
      }

      const browserAI = await getInstance();
      const timeoutMs = options.timeoutMs ?? DEFAULT_GENERATION_TIMEOUT_MS;
      const startedAt = performance.now();

      setIsGenerating(true);
      let timeoutHandle: ReturnType<typeof setTimeout> | undefined;

      try {
        const generateOptions: Record<string, unknown> = {
          useWorker: targetUseWorker,
          temperature: options.temperature ?? 0.7,
          max_tokens: options.maxTokens ?? 300,
          top_p: options.topP ?? 0.95,
        };

        if (options.systemPrompt?.trim()) {
          generateOptions.system_prompt = options.systemPrompt.trim();
        }

        const timeoutPromise = new Promise<never>((_, reject) => {
          timeoutHandle = setTimeout(() => {
            reject(new Error('Generation timeout'));
          }, timeoutMs);
        });

        const response = await Promise.race([
          browserAI.generateText(trimmedPrompt, generateOptions),
          timeoutPromise,
        ]);

        const durationMs = Math.round(performance.now() - startedAt);
        const { text, usage } = extractGeneratedText(response);

        return {
          text,
          modelId: targetModelId,
          usedWorker: targetUseWorker,
          durationMs,
          usage,
        };
      } catch (err) {
        const mapped = mapBrowserAIError(err);
        setError(mapped);
        throw new Error(mapped.error);
      } finally {
        if (timeoutHandle) {
          clearTimeout(timeoutHandle);
        }
        setIsGenerating(false);
      }
    },
    [getInstance, loadModelWithRetry, loadedModelId, loadedWithWorker, selectedModelId, useWorker]
  );

  const value = useMemo<BrowserAIContextValue>(
    () => ({
      gpuStatus,
      selectedModelId,
      setSelectedModelId,
      selectedModel,
      loadedModelId,
      loadedWithWorker,
      useWorker,
      setUseWorker,
      isLoading,
      isGenerating,
      progress,
      progressText,
      loadAttempt,
      maxAttempts,
      error,
      clearError,
      loadModelWithRetry,
      unloadModel,
      generateText,
    }),
    [
      gpuStatus,
      selectedModelId,
      selectedModel,
      loadedModelId,
      loadedWithWorker,
      useWorker,
      isLoading,
      isGenerating,
      progress,
      progressText,
      loadAttempt,
      maxAttempts,
      error,
      clearError,
      loadModelWithRetry,
      unloadModel,
      generateText,
    ]
  );

  return <BrowserAIContext.Provider value={value}>{children}</BrowserAIContext.Provider>;
}

export function useBrowserAI(): BrowserAIContextValue {
  const ctx = useContext(BrowserAIContext);
  if (!ctx) {
    throw new Error('useBrowserAI must be used inside BrowserAIProvider');
  }
  return ctx;
}
