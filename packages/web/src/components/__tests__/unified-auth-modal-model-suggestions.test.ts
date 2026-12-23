import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const source = readFileSync(resolve(__dirname, '../UnifiedAuthModal.tsx'), 'utf8');

describe('UnifiedAuthModal OpenAI model suggestions', () => {
  it('suggests the three active GPT-6 tiers', () => {
    expect(source).toContain("openai: ['gpt-6.2-sol', 'gpt-6.3-astra', 'gpt-6-luna']");
  });
});

it('suggests the active AGY and Opus models', () => {
  expect(source).toContain("google: ['Gemini Carbon (Medium)', 'Gemini Neon (High)', 'Claude Opus 5.5 (High)']");
  expect(source).toContain("'claude-opus-5-5'");
});
