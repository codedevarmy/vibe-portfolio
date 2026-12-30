export interface SupportedLanguage {
  code: string;
  label: string;
  nativeLabel: string;
}

/**
 * BCP-47 language tags supported by the Content Maker writer pipeline.
 */
export const BCP47_LANGUAGES: ReadonlyArray<SupportedLanguage> = [
  { code: 'en', label: 'Default (English)', nativeLabel: 'English' },
  { code: 'en-US', label: 'English (US)', nativeLabel: 'English' },
  { code: 'en-GB', label: 'English (UK)', nativeLabel: 'English' },
  { code: 'es-ES', label: 'Spanish', nativeLabel: 'Español' },
  { code: 'fr-FR', label: 'French', nativeLabel: 'Français' },
  { code: 'de-DE', label: 'German', nativeLabel: 'Deutsch' },
  { code: 'it-IT', label: 'Italian', nativeLabel: 'Italiano' },
  { code: 'pt-BR', label: 'Portuguese (Brazil)', nativeLabel: 'Português' },
  { code: 'pt-PT', label: 'Portuguese (Portugal)', nativeLabel: 'Português' },
  { code: 'nl-NL', label: 'Dutch', nativeLabel: 'Nederlands' },
  { code: 'zh-CN', label: 'Chinese (Simplified)', nativeLabel: '中文' },
  { code: 'zh-TW', label: 'Chinese (Traditional)', nativeLabel: '繁體中文' },
  { code: 'ja-JP', label: 'Japanese', nativeLabel: '日本語' },
  { code: 'ko-KR', label: 'Korean', nativeLabel: '한국어' },
  { code: 'ru-RU', label: 'Russian', nativeLabel: 'Русский' },
  { code: 'ar-SA', label: 'Arabic', nativeLabel: 'العربية' },
  { code: 'hi-IN', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'bn-IN', label: 'Bengali', nativeLabel: 'বাংলা' },
  { code: 'tr-TR', label: 'Turkish', nativeLabel: 'Türkçe' },
  { code: 'pl-PL', label: 'Polish', nativeLabel: 'Polski' },
  { code: 'sv-SE', label: 'Swedish', nativeLabel: 'Svenska' },
  { code: 'nb-NO', label: 'Norwegian Bokmål', nativeLabel: 'Norsk' },
  { code: 'da-DK', label: 'Danish', nativeLabel: 'Dansk' },
  { code: 'fi-FI', label: 'Finnish', nativeLabel: 'Suomi' },
] as const;

export const ALLOWED_LANGUAGE_CODES = BCP47_LANGUAGES.map((l) => l.code) as [
  string,
  ...string[],
];

export function formatLanguageLabel(code: string): string {
  const found = BCP47_LANGUAGES.find((l) => l.code === code);
  if (!found) return code;
  if (found.code === 'en') return found.label;
  return `${found.label} (${found.nativeLabel})`;
}

export function getLanguagePromptDirective(code: string): string {
  if (!code || code === 'en' || code === 'en-US' || code === 'en-GB') {
    const label = code === 'en-GB' ? 'British English (en-GB)' : 'English';
    return `Write the entire article in clear ${label}.`;
  }
  const found = BCP47_LANGUAGES.find((l) => l.code === code);
  const name = found ? `${found.label} (${found.nativeLabel}, BCP-47: ${found.code})` : code;
  return `Write the entire article natively in ${name}. Keep technical identifiers, API names, and code snippets accurate while localizing prose, headings, and explanations naturally.`;
}

export const WRITING_STYLES = [
  {
    value: 'conversational',
    label: 'Conversational',
    description: 'Approachable peer-to-peer engineering voice',
  },
  {
    value: 'casual',
    label: 'Casual',
    description: 'Relaxed, personal, easygoing blog tone',
  },
  {
    value: 'formal',
    label: 'Formal',
    description: 'Structured, polished, documentation-grade prose',
  },
  {
    value: 'technical',
    label: 'Technical Deep Dive',
    description: 'Architecture-first, precise, code & trade-off heavy',
  },
  {
    value: 'narrative',
    label: 'Storytelling / Narrative',
    description: 'Experience-driven arc with lessons and reflections',
  },
] as const;

export type WritingStyleValue = (typeof WRITING_STYLES)[number]['value'];

export const ALLOWED_WRITING_STYLES = WRITING_STYLES.map((s) => s.value) as [
  WritingStyleValue,
  ...WritingStyleValue[],
];
