import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { ReputationScore, Badge } from '@/types/reputation';

export function useReputation(address: string) {
  const scoreQuery = useQuery<ReputationScore>({
    queryKey: ['reputation', address],
    queryFn: () => api.getScore(address),
    enabled: !!address,
  });

  const badgesQuery = useQuery<Badge[]>({
    queryKey: ['badges', address],
    queryFn: () => api.getBadges(address),
    enabled: !!address,
  });

  const historyQuery = useQuery<ReputationScore[]>({
    queryKey: ['reputation-history', address],
    queryFn: () => api.getScoreHistory(address),
    enabled: !!address,
  });

  return {
    score: scoreQuery.data ?? null,
    badges: badgesQuery.data ?? [],
    history: historyQuery.data ?? [],
    isLoading: scoreQuery.isLoading || badgesQuery.isLoading,
    error: scoreQuery.error || badgesQuery.error,
  };
}
