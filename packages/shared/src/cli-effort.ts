import type { CatProvider } from './types/cat.js';

export const CLI_EFFORT_VALUES = ['none', 'low', 'medium', 'high', 'max', 'xhigh', 'ultra'] as const;
/** Maintained cross-client presets shown as suggestions in the Hub. */
export type CliEffortPreset = (typeof CLI_EFFORT_VALUES)[number];
/**
 * A canonical client effort value persisted in the runtime catalog.
 *
 * Providers evolve independently, so a member may use a native value that is
 * not yet part of our maintained preset vocabulary (for example `ultra`).
 */
export type CliEffortValue = string;
export type CliEffortProvider = 'anthropic' | 'openai';
export type CliEffortPatchValue = CliEffortValue | null;

const CLI_EFFORT_OPTIONS_BY_PROVIDER: Record<CliEffortProvider, readonly CliEffortPreset[]> = {
  anthropic: ['low', 'medium', 'high', 'max'],
  openai: ['low', 'medium', 'high', 'xhigh'],
};

const GPT_5_6_OPENAI_EFFORT_OPTIONS: readonly CliEffortPreset[] = ['low', 'medium', 'high', 'xhigh', 'max', 'ultra'];
const GPT_6_ASTRA_SOL_EFFORT_OPTIONS: readonly CliEffortPreset[] = ['low', 'medium', 'high', 'xhigh', 'max'];
const GPT_6_LUNA_EFFORT_OPTIONS: readonly CliEffortPreset[] = ['none', 'low', 'medium', 'high', 'xhigh', 'max'];

const CLI_EFFORT_DEFAULT_BY_PROVIDER: Record<CliEffortProvider, CliEffortPreset> = {
  anthropic: 'max',
  openai: 'xhigh',
};

function isCliEffortProvider(provider: string): provider is CliEffortProvider {
  return provider === 'anthropic' || provider === 'openai';
}

export function normalizeModelSlug(model: string | null | undefined): string | null {
  return model?.trim().toLowerCase().split('/').filter(Boolean).at(-1) ?? null;
}

function isGpt56Model(model: string | null | undefined): boolean {
  const modelId = normalizeModelSlug(model);
  return modelId ? /^gpt-5\.6(?:-|$)/.test(modelId) : false;
}

function isGpt62SolOr63Astra(model: string | null | undefined): boolean {
  const modelId = normalizeModelSlug(model);
  return modelId ? /^gpt-6\.(?:2-sol|3-astra)(?:-|$)/.test(modelId) : false;
}

function isGpt6Luna(model: string | null | undefined): boolean {
  const modelId = normalizeModelSlug(model);
  return modelId ? /^gpt-6-luna(?:-|$)/.test(modelId) : false;
}

export function getCliEffortOptionsForProvider(
  provider: CatProvider | string,
  model?: string | null,
): readonly CliEffortPreset[] | null {
  if (!isCliEffortProvider(provider)) return null;
  if (provider === 'openai' && isGpt56Model(model)) return GPT_5_6_OPENAI_EFFORT_OPTIONS;
  if (provider === 'openai' && isGpt62SolOr63Astra(model)) return GPT_6_ASTRA_SOL_EFFORT_OPTIONS;
  if (provider === 'openai' && isGpt6Luna(model)) return GPT_6_LUNA_EFFORT_OPTIONS;
  return CLI_EFFORT_OPTIONS_BY_PROVIDER[provider];
}

export function getDefaultCliEffortForProvider(provider: CatProvider | string): CliEffortPreset | null {
  return isCliEffortProvider(provider) ? CLI_EFFORT_DEFAULT_BY_PROVIDER[provider] : null;
}

export function isValidCliEffortForProvider(
  provider: CatProvider | string,
  effort: string | null | undefined,
  model?: string | null,
): effort is CliEffortPreset {
  if (!effort) return false;
  const options = getCliEffortOptionsForProvider(provider, model);
  return options ? options.includes(effort as CliEffortPreset) : false;
}

export function normalizeCliEffortForProvider(
  provider: CatProvider | string,
  effort: string | null | undefined,
): CliEffortValue | null {
  const nativeValue = effort?.trim();
  if (nativeValue) return nativeValue;
  return isCliEffortProvider(provider) ? CLI_EFFORT_DEFAULT_BY_PROVIDER[provider] : null;
}
