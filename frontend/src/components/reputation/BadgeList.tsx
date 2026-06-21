import { Badge } from '@/types/reputation';
import { clsx } from 'clsx';

const BADGE_COLORS: Record<string, string> = {
  TrustedMerchant: 'bg-blue-100 text-blue-700',
  ReliableBorrower: 'bg-green-100 text-green-700',
  VerifiedContributor: 'bg-purple-100 text-purple-700',
  GovernanceLeader: 'bg-yellow-100 text-yellow-700',
  TopDeveloper: 'bg-red-100 text-red-700',
};

interface Props {
  badges: Badge[];
  className?: string;
}

export function BadgeList({ badges, className }: Props) {
  if (badges.length === 0) return null;

  return (
    <div className={clsx('bg-white rounded-xl border border-gray-200 p-6 shadow-sm', className)}>
      <h3 className="text-sm font-medium text-gray-700 mb-4">Reputation Badges</h3>
      <div className="flex flex-wrap gap-2">
        {badges.map((badge) => (
          <span
            key={badge.id}
            className={clsx(
              'text-xs font-medium px-3 py-1 rounded-full',
              BADGE_COLORS[badge.badgeType] || 'bg-gray-100 text-gray-700'
            )}
          >
            {badge.badgeType}
          </span>
        ))}
      </div>
    </div>
  );
}
