import Link from 'next/link';
import { WalletConnect } from '../wallet/WalletConnect';

export function Navbar() {
  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="text-lg font-bold text-brand-700">
          SRO
        </Link>

        <div className="flex items-center gap-6 text-sm text-gray-600">
          <Link href="/dashboard" className="hover:text-brand-600 transition-colors">
            Dashboard
          </Link>
          <Link href="/leaderboard" className="hover:text-brand-600 transition-colors">
            Leaderboard
          </Link>
          <Link href="/docs" className="hover:text-brand-600 transition-colors">
            Docs
          </Link>
        </div>

        <WalletConnect />
      </div>
    </nav>
  );
}
