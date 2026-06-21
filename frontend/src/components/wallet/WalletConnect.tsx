'use client';

import { useState } from 'react';
import { getAddress, isConnected } from '@stellar/freighter-api';

export function WalletConnect() {
  const [address, setAddress] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);

  const connect = async () => {
    setConnecting(true);
    try {
      const connected = await isConnected();
      if (!connected) {
        alert('Please install the Freighter wallet extension.');
        return;
      }
      const result = await getAddress();
      if (result.address) {
        setAddress(result.address);
      }
    } catch (err) {
      console.error('Wallet connection failed', err);
    } finally {
      setConnecting(false);
    }
  };

  if (address) {
    return (
      <span className="text-xs bg-green-100 text-green-800 px-3 py-1 rounded-full font-mono">
        {address.slice(0, 6)}...{address.slice(-4)}
      </span>
    );
  }

  return (
    <button
      onClick={connect}
      disabled={connecting}
      className="bg-brand-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-brand-700 transition-colors disabled:opacity-50"
    >
      {connecting ? 'Connecting...' : 'Connect Wallet'}
    </button>
  );
}
