import { Check, Clock, Copy, ExternalLink, LogOut, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';
import type { UserProfile } from '../services/authService';
import type { SubscriptionRecord } from '../services/subscriptionService';
import { formatCountdown, getRemainingVerificationMs } from '../utils/validation';
import type { AppRoute } from './Navbar';

interface AccountPageProps {
  currentUser: UserProfile | null;
  subscriptions: SubscriptionRecord[];
  loadingSubscriptions: boolean;
  onRefreshSubscriptions: () => void;
  onLogout: () => void;
  onNavigate: (route: AppRoute) => void;
  onOpenWaitingScreen: (record: SubscriptionRecord) => void;
}

const STATUS_STYLES: Record<
  SubscriptionRecord['status'],
  { label: string; textClass: string; borderClass: string }
> = {
  pending_verification: {
    label: 'Pending Verification',
    textClass: 'text-amber-300',
    borderClass: 'border-amber-500/40',
  },
  active: {
    label: 'Active License',
    textClass: 'text-emerald-300',
    borderClass: 'border-emerald-500/40',
  },
  rejected: {
    label: 'Verification Failed',
    textClass: 'text-rose-300',
    borderClass: 'border-rose-500/40',
  },
  expired: {
    label: 'Expired',
    textClass: 'text-slate-400',
    borderClass: 'border-white/15',
  },
};

export function AccountPage({
  currentUser,
  subscriptions,
  loadingSubscriptions,
  onRefreshSubscriptions,
  onLogout,
  onNavigate,
  onOpenWaitingScreen,
}: AccountPageProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);

  useEffect(() => {
    const hasPending = subscriptions.some((s) => s.status === 'pending_verification');
    if (!hasPending) return;
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [subscriptions]);

  if (!currentUser) {
    return (
      <section className="mx-auto max-w-[1200px] px-6 py-20">
        <div className="mx-auto max-w-md rounded-xl border border-white/10 bg-[#11151D] p-8 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-white">Customer Account Portal</h1>
          <p className="text-sm text-slate-400">
            Sign in or create an account with your Gmail address to manage your Specter and
            Maxploit subscriptions and track USDT verification.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/auth')}
            className="w-full rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-500"
          >
            Sign In / Create Gmail Account
          </button>
        </div>
      </section>
    );
  }

  const copyLicense = async (id: string, key: string) => {
    try {
      await navigator.clipboard.writeText(key);
      setCopiedKeyId(id);
      setTimeout(() => setCopiedKeyId(null), 2000);
    } catch {
      setCopiedKeyId(null);
    }
  };

  return (
    <section className="mx-auto max-w-[1200px] px-6 py-12 lg:py-16 space-y-8">
      {/* Profile Header */}
      <div className="flex flex-col gap-6 rounded-xl border border-white/10 bg-[#11151D] p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-blue-400">Customer Profile</p>
          <h1 className="font-display text-2xl font-bold text-white">{currentUser.fullName}</h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="font-mono text-slate-200">{currentUser.email}</span>
            {currentUser.organization && (
              <>
                <span aria-hidden="true">·</span>
                <span>{currentUser.organization}</span>
              </>
            )}
            {currentUser.telegramLink && (
              <>
                <span aria-hidden="true">·</span>
                <span>Telegram: {currentUser.telegramLink}</span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('/pricing')}
            className="rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap"
          >
            Purchase New Plan
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#171D29] px-4 py-2.5 text-xs font-medium text-slate-200 hover:bg-[#202838] whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Subscriptions List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              Subscriptions &amp; Payment Verifications
            </h2>
            <p className="text-xs text-slate-400">
              Pending USDT submissions update here once approved.
            </p>
          </div>
          <button
            type="button"
            onClick={onRefreshSubscriptions}
            disabled={loadingSubscriptions}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#11151D] px-3 py-2 text-xs font-medium text-slate-300 hover:text-white disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loadingSubscriptions ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>
        </div>

        {loadingSubscriptions ? (
          <div className="rounded-xl border border-white/10 bg-[#11151D] p-10 text-center text-sm text-slate-400">
            Loading your subscriptions...
          </div>
        ) : subscriptions.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#11151D] p-10 text-center space-y-3">
            <p className="text-sm font-medium text-white">No subscriptions or orders yet</p>
            <p className="text-xs text-slate-400">
              Choose a Specter or Maxploit plan to start your USDT crypto checkout.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('/pricing')}
                className="rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
              >
                Browse Plans
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {subscriptions.map((sub) => {
              const statusMeta = STATUS_STYLES[sub.status];
              const remaining = getRemainingVerificationMs(sub.verificationDeadline, nowMs);

              return (
                <article
                  key={sub.id}
                  className={`rounded-xl border ${statusMeta.borderClass} bg-[#11151D] p-6`}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className={`font-semibold ${statusMeta.textClass}`}>
                          {statusMeta.label}
                        </span>
                        <span aria-hidden="true" className="text-slate-500">
                          ·
                        </span>
                        <span className="font-mono text-slate-400">Order #{sub.id.slice(0, 8)}</span>
                        <span aria-hidden="true" className="text-slate-500">
                          ·
                        </span>
                        <span className="text-slate-400">
                          {new Date(sub.submittedAt).toLocaleString()}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-white">
                        {sub.productName} — {sub.planName} ({sub.billingCycle})
                      </h3>
                      <p className="font-mono text-xs text-slate-300 tabular-nums">
                        {sub.amountUsdt} USDT via {sub.network}
                      </p>
                    </div>

                    {sub.status === 'pending_verification' && (
                      <div className="flex flex-col items-start gap-2 sm:items-end shrink-0">
                        <div className="inline-flex items-center gap-1.5 font-mono text-xs text-amber-300 tabular-nums">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {remaining > 0
                              ? `Wait window: ${formatCountdown(remaining)}`
                              : '30m window elapsed'}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenWaitingScreen(sub)}
                            className="rounded-md border border-white/15 bg-[#171D29] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#202838]"
                          >
                            View Verification Timer
                          </button>
                          <a
                            href={SITE_CONFIG.telegramSupportUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
                          >
                            <span>Telegram Support</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Submitted proof details */}
                  <div className="mt-4 grid gap-3 border-t border-white/10 pt-4 text-xs sm:grid-cols-3">
                    <div>
                      <span className="text-slate-400">Transaction ID: </span>
                      <span className="font-mono text-slate-200 break-all">
                        {sub.txId || 'Not provided'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400">Sender Wallet: </span>
                      <span className="font-mono text-slate-200 break-all">
                        {sub.senderAddress || 'Not provided'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400">Screenshot: </span>
                      <span className="text-slate-200">
                        {sub.screenshotName || 'Not uploaded'}
                      </span>
                    </div>
                  </div>

                  {/* Active License Key box once approved */}
                  {sub.status === 'active' && sub.licenseKey && (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-500/30 bg-[#0A0D13] px-4 py-3">
                      <div>
                        <p className="text-xs text-emerald-300">Activated License Key</p>
                        <code className="font-mono text-sm font-semibold text-white">
                          {sub.licenseKey}
                        </code>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyLicense(sub.id, sub.licenseKey ?? '')}
                        className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-[#171D29] px-3 py-1.5 text-xs font-medium text-white"
                      >
                        {copiedKeyId === sub.id ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy Key</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
