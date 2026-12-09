import { describe, expect, it, vi } from 'vitest';

vi.mock('@/integrations/supabase/client', () => ({ supabase: {} }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: null }) }));

import { selectUnopenedProposals } from './useUnopenedProposals';

const proposal = (id: string, isFinal = false) => ({
  id,
  title: `Proposta ${id}`,
  created_at: '2026-12-08T12:00:00.000Z',
  proposal_statuses: { is_final: isFinal },
});

describe('selectUnopenedProposals', () => {
  it('mantém somente propostas sem visualização', () => {
    expect(selectUnopenedProposals([proposal('aberta'), proposal('visualizada')], ['visualizada']))
      .toEqual([{
        id: 'aberta',
        title: 'Proposta aberta',
        created_at: '2026-12-08T12:00:00.000Z',
      }]);
  });

  it('não avisa sobre propostas finalizadas, mesmo sem visualização', () => {
    expect(selectUnopenedProposals([proposal('aprovada', true)], [])).toEqual([]);
  });

  it('limita o sininho às cinco propostas mais recentes recebidas', () => {
    const result = selectUnopenedProposals(
      ['1', '2', '3', '4', '5', '6'].map((id) => proposal(id)),
      [],
    );
    expect(result.map((item) => item.id)).toEqual(['1', '2', '3', '4', '5']);
  });
});
