import { ArrowLeft, Check, Copy, ImagePlus, Trash2, Upload } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';
import {
  ALL_PRICING_TIERS,
  type BillingCycle,
  type PricingTier,
} from '../data/products';
import type { UserProfile } from '../services/authService';
import { submitCryptoPayment, type SubscriptionRecord } from '../services/subscriptionService';
import { calculatePlanPrice, validatePaymentProof } from '../utils/validation';
import type { AppRoute } from './Navbar';

interface CheckoutPageProps {
  currentUser: UserProfile | null;
  selectedPlan: PricingTier | null;
  billingCycle: BillingCycle;
  onSelectPlan: (plan: PricingTier, cycle: BillingCycle) => void;
  onBillingCycleChange: (cycle: BillingCycle) => void;
  onNavigate: (route: AppRoute) => void;
  onPaymentSubmitted: (record: SubscriptionRecord) => void;
}

const MAX_SCREENSHOT_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);

export function CheckoutPage({
  currentUser,
  selectedPlan,
  billingCycle,
  onSelectPlan,
  onBillingCycleChange,
  onNavigate,
  onPaymentSubmitted,
}: CheckoutPageProps) {
  const activePlan = selectedPlan ?? ALL_PRICING_TIERS[1];
  const pricing = calculatePlanPrice(activePlan.monthlyUsdt, billingCycle);

  const [network, setNetwork] = useState(SITE_CONFIG.usdtNetwork);
  const [copied, setCopied] = useState(false);

  const [txId, setTxId] = useState('');
  const [senderAddress, setSenderAddress] = useState('');
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string>('');
  const [fileError, setFileError] = useState('');

  const [proofError, setProofError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const handleCopyWallet = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.usdtWalletAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setFileError('');
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      setFileError('Upload a PNG, JPG, or WEBP screenshot image.');
      return;
    }
    if (file.size > MAX_SCREENSHOT_BYTES) {
      setFileError('Screenshot file size must be 5 MB or smaller.');
      return;
    }

    setScreenshotFile(file);
    const reader = new FileReader();
    reader.onload = () => setScreenshotPreview(String(reader.result ?? ''));
    reader.readAsDataURL(file);
  };

  const removeScreenshot = () => {
    setScreenshotFile(null);
    setScreenshotPreview('');
    setFileError('');
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setProofError('');
    setFieldErrors({});

    if (!currentUser) {
      onNavigate('/auth');
      return;
    }

    const proofCheck = validatePaymentProof({
      hasScreenshot: Boolean(screenshotFile),
      txId,
      senderAddress,
    });

    if (!proofCheck.valid) {
      setProofError(proofCheck.error ?? 'Provide valid payment verification proof.');
      setFieldErrors(proofCheck.fieldErrors);
      return;
    }

    setSubmitting(true);
    const result = await submitCryptoPayment({
      user: currentUser,
      plan: activePlan,
      billingCycle,
      amountUsdt: pricing.totalUsdt,
      network,
      walletAddressPaidTo: SITE_CONFIG.usdtWalletAddress,
      txId,
      senderAddress,
      screenshotFile,
    });
    setSubmitting(false);

    if (result.error || !result.subscription) {
      setProofError(result.error ?? 'Unable to record payment submission. Please try again.');
      return;
    }

    onPaymentSubmitted(result.subscription);
  };

  return (
    <section className="mx-auto max-w-[1200px] px-6 py-12 lg:py-16">
      <button
        type="button"
        onClick={() => onNavigate('/pricing')}
        className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to Pricing Plans</span>
      </button>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        {/* Left column: Plan summary & USDT Wallet Instructions */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-white/10 bg-[#11151D] p-6">
            <p className="text-xs font-medium text-blue-400">Selected License</p>
            <div className="mt-2 flex items-baseline justify-between gap-4">
              <h1 className="font-display text-xl font-bold text-white">
                {activePlan.productName} · {activePlan.name}
              </h1>
              <span className="font-mono text-xl font-bold text-white tabular-nums">
                {pricing.totalUsdt} USDT
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-400">{activePlan.seatLabel}</p>

            {/* Change plan or billing interval */}
            <div className="mt-5 grid gap-3 border-t border-white/10 pt-5">
              <div>
                <label htmlFor="checkout-plan-select" className="block text-xs text-slate-400">
                  Switch Software Plan
                </label>
                <select
                  id="checkout-plan-select"
                  value={activePlan.id}
                  onChange={(e) => {
                    const next = ALL_PRICING_TIERS.find((t) => t.id === e.target.value);
                    if (next) onSelectPlan(next, billingCycle);
                  }}
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0A0D13] px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
                >
                  {ALL_PRICING_TIERS.map((tier) => (
                    <option key={tier.id} value={tier.id}>
                      {tier.productName} — {tier.name} ({tier.monthlyUsdt} USDT/mo)
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-slate-400">Billing Cycle</span>
                <div className="inline-flex rounded-lg border border-white/10 bg-[#0A0D13] p-0.5">
                  <button
                    type="button"
                    onClick={() => onBillingCycleChange('monthly')}
                    className={`rounded-md px-3 py-1 text-xs font-semibold ${
                      billingCycle === 'monthly' ? 'bg-blue-600 text-white' : 'text-slate-400'
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    onClick={() => onBillingCycleChange('annual')}
                    className={`rounded-md px-3 py-1 text-xs font-semibold ${
                      billingCycle === 'annual' ? 'bg-blue-600 text-white' : 'text-slate-400'
                    }`}
                  >
                    Annual (-20%)
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#11151D] p-6 space-y-5">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                Step 1. Transfer {pricing.totalUsdt} USDT
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Select your transfer network and send the exact USDT amount to the wallet address
                below.
              </p>
            </div>

            <div>
              <label htmlFor="usdt-network" className="block text-xs font-medium text-slate-300">
                USDT Network
              </label>
              <select
                id="usdt-network"
                value={network}
                onChange={(e) => setNetwork(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0A0D13] px-3 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
              >
                {SITE_CONFIG.supportedNetworks.map((net) => (
                  <option key={net.id} value={net.id}>
                    {net.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-300">
                Receiving USDT Wallet Address ({network})
              </span>
              <div className="mt-1.5 flex items-center justify-between gap-3 rounded-lg border border-white/15 bg-[#0A0D13] px-3.5 py-3">
                <code className="break-all font-mono text-xs text-slate-100">
                  {SITE_CONFIG.usdtWalletAddress}
                </code>
                <button
                  type="button"
                  onClick={handleCopyWallet}
                  aria-label="Copy USDT wallet address"
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-[#171D29] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-[#202838] shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              {!SITE_CONFIG.isWalletConfigured && (
                <p className="mt-2 text-xs text-amber-300/90">
                  Replace the placeholder wallet in siteConfig.ts or VITE_USDT_WALLET_ADDRESS before accepting live transfers.
                </p>
              )}
            </div>

            <div className="border-t border-white/10 pt-4 text-xs leading-relaxed text-slate-400">
              Need immediate assistance with a transfer?{' '}
              <a
                href={SITE_CONFIG.telegramSupportUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-blue-400 hover:text-blue-300 underline underline-offset-4"
              >
                Message Payment Verification on Telegram
              </a>
            </div>
          </div>
        </div>

        {/* Right column: Account gate + Payment proof form */}
        <div className="lg:col-span-7">
          <div className="rounded-xl border border-white/10 bg-[#11151D] p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-white">
              Step 2. Submit Payment Verification Proof
            </h2>
            <p className="mt-1.5 text-sm text-slate-400">
              Provide <strong className="font-medium text-slate-200">any one</strong> of the
              following after sending USDT: a payment screenshot, your transaction ID, or your
              sender wallet address. Submitting more than one speeds up confirmation.
            </p>

            {!currentUser ? (
              <div className="mt-6 rounded-xl border border-blue-500/40 bg-[#141C2B] p-6 space-y-4">
                <h3 className="font-display text-base font-semibold text-white">
                  Sign in with Gmail to bind your license
                </h3>
                <p className="text-sm text-slate-300">
                  Your subscription and payment proof are stored under your Gmail account so you
                  can track the 30-minute verification window and access your license key once
                  confirmed.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('/auth')}
                  className="inline-flex items-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
                >
                  Sign In or Create Gmail Account
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                <div className="rounded-lg border border-white/10 bg-[#0A0D13] px-4 py-3 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Submitting as <strong className="text-white">{currentUser.email}</strong>
                  </span>
                  <span className="text-slate-400">{currentUser.fullName}</span>
                </div>

                {proofError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-rose-500/40 bg-rose-950/30 px-4 py-3 text-xs text-rose-200"
                  >
                    {proofError}
                  </div>
                )}

                {/* Screenshot Upload */}
                <div>
                  <label
                    htmlFor="payment-screenshot"
                    className="block text-xs font-medium text-slate-300"
                  >
                    Payment Screenshot (Optional if TxID or Sender Address provided)
                  </label>

                  {screenshotPreview ? (
                    <div className="mt-2 flex items-center justify-between gap-4 rounded-lg border border-white/15 bg-[#0A0D13] p-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={screenshotPreview}
                          alt="Uploaded payment proof preview"
                          className="h-14 w-20 rounded border border-white/10 object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-white">
                            {screenshotFile?.name}
                          </p>
                          <p className="text-xs text-slate-400 tabular-nums">
                            {screenshotFile ? `${Math.round(screenshotFile.size / 1024)} KB` : ''}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={removeScreenshot}
                        aria-label="Remove uploaded screenshot"
                        className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#171D29] px-2.5 py-1.5 text-xs text-slate-300 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  ) : (
                    <label
                      htmlFor="payment-screenshot"
                      className="mt-2 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-white/20 bg-[#0A0D13] px-4 py-6 text-center transition-colors hover:border-blue-500/60 hover:bg-[#0E131D]"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#151A25] text-blue-400">
                        <ImagePlus className="h-5 w-5" />
                      </div>
                      <div className="text-xs text-slate-300">
                        <span className="font-semibold text-blue-400">Upload screenshot</span>{' '}
                        (PNG, JPG, or WEBP up to 5 MB)
                      </div>
                      <input
                        id="payment-screenshot"
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                    </label>
                  )}

                  {fileError && <p className="mt-1.5 text-xs text-rose-400">{fileError}</p>}
                </div>

                {/* Transaction ID */}
                <div>
                  <label htmlFor="payment-txid" className="block text-xs font-medium text-slate-300">
                    Transaction ID / TxHash (Optional if Screenshot or Sender Address provided)
                  </label>
                  <input
                    id="payment-txid"
                    type="text"
                    value={txId}
                    onChange={(e) => setTxId(e.target.value)}
                    placeholder="e.g. 9f8e7d6c5b4a3210fedcba9876543210..."
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0A0D13] px-3.5 py-2.5 font-mono text-xs text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                  {fieldErrors.txId && (
                    <p className="mt-1 text-xs text-rose-400">{fieldErrors.txId}</p>
                  )}
                </div>

                {/* Sender Wallet Address */}
                <div>
                  <label
                    htmlFor="payment-sender"
                    className="block text-xs font-medium text-slate-300"
                  >
                    Sender Wallet Address (Optional if Screenshot or TxID provided)
                  </label>
                  <input
                    id="payment-sender"
                    type="text"
                    value={senderAddress}
                    onChange={(e) => setSenderAddress(e.target.value)}
                    placeholder="The wallet address you sent USDT from"
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0A0D13] px-3.5 py-2.5 font-mono text-xs text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                  {fieldErrors.senderAddress && (
                    <p className="mt-1 text-xs text-rose-400">{fieldErrors.senderAddress}</p>
                  )}
                </div>

                <div className="border-t border-white/10 pt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-slate-400">
                    Standard verification time: <strong className="text-slate-200">30 minutes</strong>
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500 disabled:opacity-60 whitespace-nowrap shrink-0"
                  >
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    <span>{submitting ? 'Submitting Proof...' : 'Submit Payment Verification'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
