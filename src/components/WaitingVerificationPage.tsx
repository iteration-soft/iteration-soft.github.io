import { Clock, ExternalLink, MessageCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';
import type { SubscriptionRecord } from '../services/subscriptionService';
import { formatCountdown, getRemainingVerificationMs } from '../utils/validation';
import type { AppRoute } from './Navbar';

interface WaitingVerificationPageProps {
  submission: SubscriptionRecord | null;
  onNavigate: (route: AppRoute) => void;
}

export function WaitingVerificationPage({
  submission,
  onNavigate,
}: WaitingVerificationPageProps) {
  const [remainingMs, setRemainingMs] = useState<number>(() =>
    submission ? getRemainingVerificationMs(submission.verificationDeadline) : 0
  );

  useEffect(() => {
    if (!submission) return;
    const update = () => {
      setRemainingMs(getRemainingVerificationMs(submission.verificationDeadline));
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [submission]);

  if (!submission) {
    return (
      <section className="mx-auto max-w-[1200px] px-6 py-20 text-center">
        <div className="mx-auto max-w-md rounded-xl border border-white/10 bg-[#11151D] p-8 space-y-4">
          <h1 className="font-display text-xl font-bold text-white">No Active Submission</h1>
          <p className="text-sm text-slate-400">
            Select a Specter or Maxploit plan to initiate USDT verification, or inspect your existing
            orders in your account portal.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('/pricing')}
              className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
            >
              View Plans
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/account')}
              className="rounded-lg border border-white/15 bg-[#171D29] px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-[#202838]"
            >
              My Account
            </button>
          </div>
        </div>
      </section>
    );
  }

  const windowElapsed = remainingMs <= 0;

  return (
    <section className="mx-auto max-w-[1200px] px-6 py-10 lg:py-12">
      <div className="mx-auto max-w-2xl rounded-xl border border-white/10 bg-[#11151D] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <p className="text-xs font-medium text-amber-400">Status: Pending Verification</p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-white">
              Payment Proof Received
            </h1>
          </div>
          <span className="font-mono text-xs text-slate-400">
            Order #{submission.id.slice(0, 8)}
          </span>
        </div>

        {/* 30-Minute Countdown Window */}
        <div className="mt-5 rounded-xl border border-amber-500/30 bg-[#171923] p-5 text-center">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-amber-300">
            <Clock className="h-4 w-4" aria-hidden="true" />
            <span>Estimated Verification Window (30 Minutes)</span>
          </div>

          <p
            data-testid="verification-countdown"
            className="mt-3 font-mono text-4xl font-bold tracking-tight text-white tabular-nums sm:text-5xl"
          >
            {formatCountdown(remainingMs)}
          </p>

          <p className="mt-3 text-sm text-slate-300">
            {windowElapsed
              ? 'The 30-minute standard window has elapsed. Contact payment verification support on Telegram with your Order ID for immediate confirmation.'
              : 'Our team is confirming your USDT transfer on-chain. Once verified, your subscription will activate automatically in your Account portal.'}
          </p>
        </div>

        {/* Telegram Payment Verification Support */}
        <div className="mt-6 rounded-xl border border-blue-500/35 bg-[#121A28] p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="font-display text-sm font-semibold text-white">
              Customer Payment Verification Support
            </h2>
            <p className="text-xs text-slate-300">
              Need expedited review or want to share additional proof? Message support directly on
              Telegram ({SITE_CONFIG.telegramHandle}).
            </p>
          </div>
          <a
            href={SITE_CONFIG.telegramSupportUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Contact Telegram Support</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Submitted Order Summary */}
        <div className="mt-6 border-t border-white/10 pt-6 space-y-3 text-sm">
          <h2 className="font-display text-sm font-semibold text-white">Submission Summary</h2>
          <dl className="grid gap-3 sm:grid-cols-2 text-xs">
            <div className="rounded-lg border border-white/10 bg-[#0A0D13] p-3">
              <dt className="text-slate-400">Software &amp; Plan</dt>
              <dd className="mt-1 font-medium text-white">
                {submission.productName} · {submission.planName} ({submission.billingCycle})
              </dd>
            </div>
            <div className="rounded-lg border border-white/10 bg-[#0A0D13] p-3">
              <dt className="text-slate-400">Amount &amp; Network</dt>
              <dd className="mt-1 font-mono font-medium text-white tabular-nums">
                {submission.amountUsdt} USDT · {submission.network}
              </dd>
            </div>
            <div className="rounded-lg border border-white/10 bg-[#0A0D13] p-3">
              <dt className="text-slate-400">Account Gmail</dt>
              <dd className="mt-1 font-mono text-slate-200">{submission.userEmail}</dd>
            </div>
            <div className="rounded-lg border border-white/10 bg-[#0A0D13] p-3">
              <dt className="text-slate-400">Proof Provided</dt>
              <dd className="mt-1 text-slate-200 space-y-0.5">
                {submission.screenshotName && <div>Screenshot: {submission.screenshotName}</div>}
                {submission.txId && (
                  <div className="truncate font-mono">TxID: {submission.txId}</div>
                )}
                {submission.senderAddress && (
                  <div className="truncate font-mono">Sender: {submission.senderAddress}</div>
                )}
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
          <button
            type="button"
            onClick={() => onNavigate('/account')}
            className="rounded-lg border border-white/15 bg-[#171D29] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#202838]"
          >
            Go to Account &amp; Subscriptions
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="text-xs font-medium text-slate-400 hover:text-white"
          >
            Return to Overview
          </button>
        </div>
      </div>
    </section>
  );
}
