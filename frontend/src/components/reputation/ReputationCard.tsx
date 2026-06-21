import { ReputationScore } from '@/types/reputation';
import { clsx } from 'clsx';

interface Props {
  score: ReputationScore;
}

function ScoreBar({ label, value }: { label: string; value: number }) {
  const pct = Math.min((value / 1000) * 100, 100);
  return (
    <div>
      <div className="flex justify-between text-xs text-gray-500 mb-1">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-brand-500 rounded-full transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function scoreColor(total: number) {
  if (total >= 750) return 'text-green-600';
  if (total >= 500) return 'text-yellow-600';
  return 'text-red-500';
}

export function ReputationCard({ score }: Props) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-medium text-gray-500">Reputation Score</h2>
        <span className={clsx('text-3xl font-bold', scoreColor(score.total))}>
          {score.total}
        </span>
      </div>

      <p className="text-xs text-gray-400 font-mono mb-6 truncate">{score.address}</p>

      <div className="space-y-3">
        <ScoreBar label="Payment History" value={score.paymentHistory} />
        <ScoreBar label="Governance" value={score.governance} />
        <ScoreBar label="Contribution" value={score.contribution} />
        <ScoreBar label="Marketplace" value={score.marketplace} />
        <ScoreBar label="Account Age" value={score.accountAge} />
      </div>

      <p className="text-xs text-gray-400 mt-4">
        Last updated: {new Date(score.updatedAt).toLocaleDateString()}
      </p>
    </div>
  );
}
