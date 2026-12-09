import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export type UnopenedProposal = { id: string; title: string; created_at: string };

type ProposalCandidate = UnopenedProposal & {
  proposal_statuses: { is_final: boolean | null } | null;
};

export function selectUnopenedProposals(
  proposals: ProposalCandidate[],
  viewedProposalIds: string[],
): UnopenedProposal[] {
  const viewed = new Set(viewedProposalIds);
  return proposals
    .filter((proposal) => !proposal.proposal_statuses?.is_final && !viewed.has(proposal.id))
    .slice(0, 5)
    .map(({ id, title, created_at }) => ({ id, title, created_at }));
}

/** Propostas com mais de 24h (e menos de 30 dias), não finalizadas, que o cliente ainda não abriu. */
export function useUnopenedProposals() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['unopened-proposals', user?.id],
    enabled: !!user,
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<UnopenedProposal[]> => {
      const now = Date.now();
      const { data: proposals, error: proposalsError } = await supabase
        .from('proposals')
        .select('id, title, created_at, proposal_statuses(is_final)')
        .eq('user_id', user!.id)
        .lte('created_at', new Date(now - 24 * 3600_000).toISOString())
        .gte('created_at', new Date(now - 30 * 86_400_000).toISOString())
        .order('created_at', { ascending: false })
        .limit(50);

      if (proposalsError) throw proposalsError;
      const candidates = (proposals ?? []) as ProposalCandidate[];
      if (candidates.length === 0) return [];

      // proposal_views has no foreign key to proposals, so it cannot be embedded in the query above.
      const { data: views, error: viewsError } = await supabase
        .from('proposal_views')
        .select('proposal_id')
        .in('proposal_id', candidates.map((proposal) => proposal.id));

      if (viewsError) throw viewsError;
      return selectUnopenedProposals(
        candidates,
        (views ?? []).map((view) => view.proposal_id),
      );
    },
  });
}
