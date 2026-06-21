'use client';

import { useState } from 'react';
import { ReputationCard } from '@/components/reputation/ReputationCard';
import { ScoreChart } from '@/components/reputation/ScoreChart';
import { BadgeList } from '@/components/reputation/BadgeList';
import { useReputation } from '@/hooks/useReputation';

export default function DashboardPage() {
  const [address, setAddress] = useState('');
  const [query, setQuery] = useState('');
  const { score, badges, history, isLoading, error } = useReputation(query);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setQuery(address.trim());
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Reputation Dashboard</h1>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-3 mb-10">
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Enter Stellar address (G...)"
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
        <button
          type="submit"
          className="bg-brand-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-brand-700 transition-colors"
        >
          Lookup
        </button>
      </form>

      {isLoading && <p className="text-gray-500">Loading reputation data...</p>}
      {error && <p className="text-red-500">Failed to load data for this address.</p>}

      {score && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <ReputationCard score={score} />
            <BadgeList badges={badges} className="mt-6" />
          </div>
          <div className="lg:col-span-2">
            <ScoreChart history={history} />
          </div>
        </div>
      )}
    </div>
  );
}
