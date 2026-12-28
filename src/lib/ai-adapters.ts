import { geminiText, type GeminiTextModel } from '@tanstack/ai-gemini';
import { grokImage, type GrokImageModel } from '@tanstack/ai-grok';
import { openaiImage, type OpenAIImageModel } from '@tanstack/ai-openai';

export const GEMINI_WRITER_MODELS: ReadonlyArray<{
  id: GeminiTextModel;
  label: string;
  description: string;
}> = [
  {
    id: 'gemini-4-hydrogen',
    label: 'Gemini 4 Hydrogen',
    description: 'Balanced depth and clarity for long-form technical articles',
  },
  {
    id: 'gemini-3.5-flash-lite',
    label: 'Gemini 3.5 Flash Lite',
    description: 'Fast and economical for quick outlines and drafts',
  },
  {
    id: 'gemini-4-neon',
    label: 'Gemini 4 Neon',
    description: 'Advanced reasoning for architecture deep dives (paid tier)',
  },
];

export const DEFAULT_GEMINI_MODEL: GeminiTextModel = 'gemini-4-hydrogen';

export const GROK_IMAGE_MODEL_OPTIONS: ReadonlyArray<{
  id: GrokImageModel;
  label: string;
  description: string;
}> = [
  {
    id: 'grok-imagine-image-2.0',
    label: 'Grok Imagine 2.0',
    description: 'Recommended xAI model with quality control and 16:9 / 2k sizes',
  },
  {
    id: 'grok-imagine-image-quality',
    label: 'Grok Imagine Quality',
    description: 'High-detail editorial visuals',
  },
  {
    id: 'grok-imagine-image',
    label: 'Grok Imagine',
    description: 'Standard fast generation',
  },
];

export const GROK_IMAGE_SIZES = [
  '16:9_2k',
  '16:9_1.5k',
  '16:9',
  '3:2_2k',
  '1:1_2k',
] as const;

export const GROK_IMAGE_QUALITIES = ['auto', 'medium', 'low'] as const;

export const OPENAI_IMAGE_MODEL_OPTIONS: ReadonlyArray<{
  id: OpenAIImageModel;
  label: string;
  description: string;
}> = [
  {
    id: 'gpt-image-2.5-flare',
    label: 'GPT Image 2.5 Flare',
    description: 'Recommended crisp editorial illustration model',
  },
  {
    id: 'gpt-image-2.6-flare',
    label: 'GPT Image 2.6 Flare',
    description: 'Latest high-contrast photoreal and design output',
  },
  {
    id: 'gpt-image-2.5-sunburst',
    label: 'GPT Image 2.5 Sunburst',
    description: 'Warm, stylized graphic aesthetic',
  },
  {
    id: 'gpt-image-1',
    label: 'GPT Image 1',
    description: 'Baseline OpenAI image generation model',
  },
];

export const OPENAI_IMAGE_SIZES = [
  '1536x1024',
  '1024x1024',
  '1024x1536',
  'auto',
] as const;

export const OPENAI_IMAGE_QUALITIES = ['auto', 'high', 'medium', 'low'] as const;

export type ImageProviderId = 'grok' | 'openai';

export interface ProviderAvailability {
  gemini: boolean;
  grok: boolean;
  openai: boolean;
}

/**
 * Returns server-side credential readiness as booleans only.
 * Never returns API key values or prefixes to the client.
 */
export function getProviderAvailability(): ProviderAvailability {
  return {
    gemini: Boolean(process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY),
    grok: Boolean(process.env.XAI_API_KEY),
    openai: Boolean(process.env.OPENAI_API_KEY),
  };
}

export function getGeminiTextAdapter(model: GeminiTextModel = DEFAULT_GEMINI_MODEL) {
  if (!process.env.GOOGLE_API_KEY && !process.env.GEMINI_API_KEY) {
    throw new Error(
      'GEMINI_API_KEY is not configured on the server. Add it to your local .env file or Settings > Secrets before generating articles.'
    );
  }
  return geminiText(model);
}

export function getGrokImageAdapter(model: GrokImageModel = 'grok-imagine-image-2.0') {
  if (!process.env.XAI_API_KEY) {
    throw new Error(
      'XAI_API_KEY is not configured on the server. Add it to your local .env file or Settings > Secrets to generate images with Grok.'
    );
  }
  return grokImage(model);
}

export function getOpenAIImageAdapter(model: OpenAIImageModel = 'gpt-image-2.5-flare') {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error(
      'OPENAI_API_KEY is not configured on the server. Add it to your local .env file or Settings > Secrets to generate images with OpenAI.'
    );
  }
  return openaiImage(model);
}
