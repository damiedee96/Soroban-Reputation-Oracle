import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 text-center">
      <h1 className="text-4xl font-bold text-gray-900 mb-4">
        Soroban Reputation Oracle
      </h1>
      <p className="text-xl text-gray-600 max-w-2xl mb-8">
        The portable, programmable trust layer for the Soroban ecosystem. Build verifiable reputation
        across decentralized applications.
      </p>
      <div className="flex gap-4">
        <Link
          href="/dashboard"
          className="bg-brand-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-brand-700 transition-colors"
        >
          View Dashboard
        </Link>
        <Link
          href="/docs"
          className="border border-brand-600 text-brand-600 px-6 py-3 rounded-lg font-medium hover:bg-brand-50 transition-colors"
        >
          Developer Docs
        </Link>
      </div>
    </div>
  );
}
