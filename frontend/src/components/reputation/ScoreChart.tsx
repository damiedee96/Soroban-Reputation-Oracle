'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { ReputationScore } from '@/types/reputation';

interface Props {
  history: ReputationScore[];
}

export function ScoreChart({ history }: Props) {
  const data = history.map((s) => ({
    date: new Date(s.updatedAt).toLocaleDateString(),
    Total: s.total,
    Payment: s.paymentHistory,
    Governance: s.governance,
    Contribution: s.contribution,
  }));

  if (data.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm flex items-center justify-center h-64 text-gray-400">
        No history available
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <h3 className="text-sm font-medium text-gray-700 mb-4">Score History</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="date" tick={{ fontSize: 11 }} />
          <YAxis domain={[0, 1000]} tick={{ fontSize: 11 }} />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="Total" stroke="#0ea5e9" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="Payment" stroke="#10b981" strokeWidth={1.5} dot={false} />
          <Line type="monotone" dataKey="Governance" stroke="#8b5cf6" strokeWidth={1.5} dot={false} />
          <Line type="monotone" dataKey="Contribution" stroke="#f59e0b" strokeWidth={1.5} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
