export interface PaymentConfig {
  usdtWalletAddress: string;
  usdtNetwork: string;
  supportedNetworks: { id: string; label: string; note: string }[];
  telegramSupportUrl: string;
  telegramHandle: string;
  verificationWindowMinutes: number;
  isWalletConfigured: boolean;
  isTelegramConfigured: boolean;
}

const rawWallet = (import.meta.env.VITE_USDT_WALLET_ADDRESS ?? '').trim();
const rawNetwork = (import.meta.env.VITE_USDT_NETWORK ?? '').trim();
const rawTelegram = (import.meta.env.VITE_TELEGRAM_SUPPORT_URL ?? '').trim();

function sanitizeExternalUrl(url: string, fallback: string): string {
  if (!url) return fallback;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export const SITE_CONFIG: PaymentConfig = {
  usdtWalletAddress: rawWallet || 'TReplaceWithYourUSDTWalletAddress',
  usdtNetwork: rawNetwork || 'TRC-20',
  supportedNetworks: [
    { id: 'TRC-20', label: 'USDT (TRC-20 · TRON)', note: 'Lowest network fees · ~1 min confirmation' },
    { id: 'BEP-20', label: 'USDT (BEP-20 · BNB Chain)', note: 'Fast settlement · ~15 sec confirmation' },
    { id: 'ERC-20', label: 'USDT (ERC-20 · Ethereum)', note: 'Standard mainnet settlement' },
  ],
  telegramSupportUrl: sanitizeExternalUrl(rawTelegram, 'https://t.me/kestrel_payment_support'),
  telegramHandle: rawTelegram ? rawTelegram.replace(/^https?:\/\/t\.me\//i, '@') : '@kestrel_payment_support',
  verificationWindowMinutes: 30,
  isWalletConfigured: Boolean(rawWallet),
  isTelegramConfigured: Boolean(rawTelegram),
};
