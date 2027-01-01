// @ts-check
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { checkGitHubPollerCoverage } from '../dist/domains/plugin/github-poller-coverage.js';

// Startup guard for the 2026-07-15 missed-wake incident: capabilities.json lost its
// GitHub schedule rows, no poller was registered, yet register_pr_tracking kept
// returning ok and the rehydrate summary line still printed. The guard must make
// that state loud instead of silent.

const PR_POLLERS = ['schedule:github:cicd-check', 'schedule:github:review-feedback', 'schedule:github:conflict-check'];
const ISSUE_POLLER = 'schedule:github:issue-tracking';

let seq = 0;
function task(kind, status = 'doing') {
  seq += 1;
  return { id: `t${seq}`, kind, status };
}

function makeStore(tasks) {
  return { listByKind: async (kind) => tasks.filter((t) => t.kind === kind) };
}

function makeLog() {
  const warnings = [];
  return { warnings, info: () => {}, warn: (msg) => warnings.push(String(msg)) };
}

describe('checkGitHubPollerCoverage (missed-wake startup guard)', () => {
  it('warns loudly when active pr_tracking exists but no GitHub poller is registered', async () => {
    const log = makeLog();
    const result = await checkGitHubPollerCoverage({
      taskStore: makeStore([task('pr_tracking'), task('pr_tracking')]),
      registeredTaskIds: ['f233-ball-custody-probe'],
      log,
    });
    assert.equal(result.status, 'pollers-missing');
    assert.equal(result.activePrTracking, 2);
    assert.deepEqual([...result.missingTaskIds].sort(), [...PR_POLLERS].sort());
    assert.equal(log.warnings.length, 1);
    for (const id of PR_POLLERS) {
      assert.ok(log.warnings[0].includes(id), `warning must name ${id}`);
    }
  });

  it('is silent when all three PR pollers are registered', async () => {
    const log = makeLog();
    const result = await checkGitHubPollerCoverage({
      taskStore: makeStore([task('pr_tracking')]),
      registeredTaskIds: PR_POLLERS,
      log,
    });
    assert.equal(result.status, 'ok');
    assert.deepEqual(result.missingTaskIds, []);
    assert.equal(log.warnings.length, 0);
  });

  it('reports only the missing subset when pollers are partially registered', async () => {
    const log = makeLog();
    const result = await checkGitHubPollerCoverage({
      taskStore: makeStore([task('pr_tracking')]),
      registeredTaskIds: [PR_POLLERS[0]],
      log,
    });
    assert.equal(result.status, 'pollers-missing');
    assert.deepEqual([...result.missingTaskIds].sort(), [
      'schedule:github:conflict-check',
      'schedule:github:review-feedback',
    ]);
    assert.equal(log.warnings.length, 1);
  });

  it('ignores done pr_tracking tasks', async () => {
    const log = makeLog();
    const result = await checkGitHubPollerCoverage({
      taskStore: makeStore([task('pr_tracking', 'done')]),
      registeredTaskIds: [],
      log,
    });
    assert.equal(result.status, 'no-active-tracking');
    assert.equal(result.activePrTracking, 0);
    assert.equal(log.warnings.length, 0);
  });

  it('requires the issue poller for active issue_tracking', async () => {
    const log = makeLog();
    const result = await checkGitHubPollerCoverage({
      taskStore: makeStore([task('issue_tracking')]),
      registeredTaskIds: PR_POLLERS,
      log,
    });
    assert.equal(result.status, 'pollers-missing');
    assert.equal(result.activeIssueTracking, 1);
    assert.deepEqual(result.missingTaskIds, [ISSUE_POLLER]);
    assert.equal(log.warnings.length, 1);
  });

  it('does not require pollers when nothing is tracked', async () => {
    const log = makeLog();
    const result = await checkGitHubPollerCoverage({
      taskStore: makeStore([]),
      registeredTaskIds: [],
      log,
    });
    assert.equal(result.status, 'no-active-tracking');
    assert.equal(log.warnings.length, 0);
  });

  it('never throws when the task store fails, and says so', async () => {
    const log = makeLog();
    const result = await checkGitHubPollerCoverage({
      taskStore: {
        listByKind: async () => {
          throw new Error('redis down');
        },
      },
      registeredTaskIds: [],
      log,
    });
    assert.equal(result.status, 'check-failed');
    assert.equal(log.warnings.length, 1);
    assert.ok(log.warnings[0].includes('redis down'));
  });
});
