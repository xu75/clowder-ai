/**
 * F202 startup guard: GitHub poller coverage (2026-07-15 missed-wake incident).
 *
 * capabilities.json can lose its GitHub schedule rows while the one-time migration
 * markers stay behind, so no poller gets registered. register_pr_tracking still
 * returns ok and the rehydrate summary line still prints, so the loss is silent.
 * This check makes that state loud. It is read-only: it never rewrites
 * capabilities.json, which is operator-owned runtime config.
 */

type TrackingKind = 'pr_tracking' | 'issue_tracking';

interface TrackedTask {
  status: string;
}

export interface GitHubPollerCoverageDeps {
  taskStore: { listByKind(kind: TrackingKind): TrackedTask[] | Promise<TrackedTask[]> };
  registeredTaskIds: readonly string[];
  log: { warn(msg: string): void };
}

export interface GitHubPollerCoverageResult {
  status: 'ok' | 'no-active-tracking' | 'pollers-missing' | 'check-failed';
  activePrTracking: number;
  activeIssueTracking: number;
  missingTaskIds: string[];
}

/** Pollers that wake cats for PR work: CI result, review feedback, merge conflicts. */
export const GITHUB_PR_POLLER_TASK_IDS: readonly string[] = [
  'schedule:github:cicd-check',
  'schedule:github:review-feedback',
  'schedule:github:conflict-check',
];

/** Poller that wakes cats for issue comments. */
export const GITHUB_ISSUE_POLLER_TASK_IDS: readonly string[] = ['schedule:github:issue-tracking'];

function countActive(tasks: readonly TrackedTask[]): number {
  return tasks.filter((t) => t.status !== 'done').length;
}

/**
 * Compare active tracking tasks against the pollers actually registered in the
 * scheduler. Call after schedule rehydration and before taskRunnerV2.start().
 * Never throws: a failing task store is reported as check-failed.
 */
export async function checkGitHubPollerCoverage(deps: GitHubPollerCoverageDeps): Promise<GitHubPollerCoverageResult> {
  try {
    const [prTasks, issueTasks] = await Promise.all([
      deps.taskStore.listByKind('pr_tracking'),
      deps.taskStore.listByKind('issue_tracking'),
    ]);
    const activePrTracking = countActive(prTasks);
    const activeIssueTracking = countActive(issueTasks);
    if (activePrTracking === 0 && activeIssueTracking === 0) {
      return { status: 'no-active-tracking', activePrTracking, activeIssueTracking, missingTaskIds: [] };
    }

    const registered = new Set(deps.registeredTaskIds);
    const required: string[] = [
      ...(activePrTracking > 0 ? GITHUB_PR_POLLER_TASK_IDS : []),
      ...(activeIssueTracking > 0 ? GITHUB_ISSUE_POLLER_TASK_IDS : []),
    ];
    const missingTaskIds = required.filter((id) => !registered.has(id));
    if (missingTaskIds.length === 0) {
      return { status: 'ok', activePrTracking, activeIssueTracking, missingTaskIds: [] };
    }

    deps.log.warn(
      `[F202-2] GitHub poller coverage gap: ${activePrTracking} active pr_tracking and ` +
        `${activeIssueTracking} active issue_tracking task(s), but these pollers are not registered: ` +
        `${missingTaskIds.join(', ')}. register_pr_tracking will still succeed, but CI, review and conflict ` +
        'wake-ups will NOT fire. Check capabilities.json for plugin:github:* schedule entries ' +
        '(operator action; the one-time migration markers prevent an automatic backfill).',
    );
    return { status: 'pollers-missing', activePrTracking, activeIssueTracking, missingTaskIds };
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    deps.log.warn(`[F202-2] GitHub poller coverage check failed (not verified): ${reason}`);
    return { status: 'check-failed', activePrTracking: 0, activeIssueTracking: 0, missingTaskIds: [] };
  }
}
