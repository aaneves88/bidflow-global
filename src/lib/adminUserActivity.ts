export type ActivityStatus = 'never' | 'no_proposal' | 'active' | 'inactive';

const ACTIVITY_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

export function getAdminUserActivityStatus(
  proposalsCount: number,
  lastProposalAt: string | null,
  now = Date.now(),
): ActivityStatus {
  if (proposalsCount === 0) return 'no_proposal';
  if (!lastProposalAt) return 'inactive';

  return now - new Date(lastProposalAt).getTime() <= ACTIVITY_WINDOW_MS
    ? 'active'
    : 'inactive';
}