import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it } from 'node:test';

const repoRoot = resolve(import.meta.dirname, '../../..');
const template = JSON.parse(readFileSync(resolve(repoRoot, 'cat-template.json'), 'utf8'));

function variant(id) {
  for (const breed of template.breeds) {
    const match = breed.variants.find((candidate) => candidate.id === id);
    if (match) return match;
  }
  throw new Error(`missing template variant ${id}`);
}

describe('GPT-6 Maine Coon model mapping', () => {
  it('maps the three stable cat identities to their selected GPT-6 tiers', () => {
    assert.equal(variant('codex-default').defaultModel, 'gpt-6.2-sol');
    assert.equal(variant('codex-gpt52').defaultModel, 'gpt-6.3-astra');
    assert.equal(variant('codex-spark').defaultModel, 'gpt-6-luna');
    assert.deepEqual(variant('codex-spark').cli.defaultArgs, ['exec', '--json', '-m', 'gpt-6-luna']);
  });

  it('keeps the Codex account defaults aligned with active mappings', () => {
    assert.equal(template.clientDefaults.codex.defaultModel, 'gpt-6.2-sol');
    assert.deepEqual(template.clientDefaults.codex.models, ['gpt-6.2-sol', 'gpt-6.3-astra', 'gpt-6-luna']);
  });
});

describe('Opus and AGY member defaults', () => {
  it('offers the selected Opus model in the Claude account', () => {
    assert.equal(variant('opus-default').defaultModel, 'claude-opus-5-5');
    assert.ok(template.clientDefaults.claude.models.includes(variant('opus-default').defaultModel));
  });

  it('keeps the two Gemini members aligned with AGY selectors', () => {
    const models = [variant('gemini-default').defaultModel, variant('gemini-25').defaultModel];
    assert.deepEqual(models, ['Gemini Carbon (Medium)', 'Gemini Neon (High)']);
    assert.deepEqual(template.clientDefaults.gemini.models.slice(0, 2), models);
  });
});

it('keeps public handles on the intended members after catalog updates', () => {
  const handles = new Map();
  for (const breed of template.breeds) {
    for (const alias of breed.mentionPatterns ?? []) handles.set(alias, breed.catId);
    for (const member of breed.variants) {
      for (const alias of member.mentionPatterns ?? []) handles.set(alias, member.catId ?? breed.catId);
    }
  }
  for (const [alias, id] of Object.entries({
    '@gpt62': 'codex',
    '@gpt63': 'gpt52',
    '@gpt52': 'gpt52',
    '@spark': 'spark',
    '@opus': 'opus',
    '@carbon': 'gemini',
    '@neon': 'gemini25',
    '@gemini25': 'gemini25',
  }))
    assert.equal(handles.get(alias), id, alias);
});
