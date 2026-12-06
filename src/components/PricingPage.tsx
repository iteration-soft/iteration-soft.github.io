import { useState } from 'react';
import {
  BUNDLE_PLANS,
  MAXPLOIT_PRODUCT,
  SPECTER_PRODUCT,
  type BillingCycle,
  type PricingTier,
} from '../data/products';
import { PricingSection } from './PricingSection';

interface PricingPageProps {
  billingCycle: BillingCycle;
  onBillingCycleChange: (cycle: BillingCycle) => void;
  onSelectPlan: (plan: PricingTier, cycle: BillingCycle) => void;
}

type CatalogFilter = 'all' | 'specter' | 'maxploit' | 'bundle';

const PAYMENT_STEPS = [
  {
    step: '01',
    title: 'Register with Gmail',
    desc: 'Create an account using your Gmail address to bind your software license and subscription history.',
  },
  {
    step: '02',
    title: 'Transfer USDT',
    desc: 'Send the exact plan amount in USDT (TRC-20, BEP-20, or ERC-20) to the designated receiving wallet.',
  },
  {
    step: '03',
    title: 'Submit Any Proof',
    desc: 'Provide a payment screenshot, transaction ID (TxHash), or sender wallet address—any one of them.',
  },
  {
    step: '04',
    title: '30-Minute Verification',
    desc: 'Your order enters a 30-minute confirmation window with instant Telegram payment support access.',
  },
];

export function PricingPage({
  billingCycle,
  onBillingCycleChange,
  onSelectPlan,
}: PricingPageProps) {
  const [filter, setFilter] = useState<CatalogFilter>('all');

  return (
    <div className="pb-12">
      <section className="mx-auto max-w-[1200px] px-6 pt-14 pb-6">
        <p className="text-xs font-medium text-blue-400">Commercial Licensing · USDT Settlement</p>
        <h1
          className="mt-2 font-display font-bold tracking-tight text-white"
          style={{ fontSize: 'clamp(2.1rem, 3.6vw, 3rem)', textWrap: 'balance' }}
        >
          Transparent pricing for Specter, Maxploit, and combined suites.
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-300">
          Choose an individual license or bundle both platforms. Save 20% with annual settlement.
        </p>

        <div
          role="group"
          aria-label="Filter pricing by software"
          className="mt-8 inline-flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-[#11151D] p-1"
        >
          {(
            [
              { id: 'all', label: 'All Plans' },
              { id: 'specter', label: 'Specter' },
              { id: 'maxploit', label: 'Maxploit' },
              { id: 'bundle', label: 'Suite Bundles' },
            ] as { id: CatalogFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                filter === tab.id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {(filter === 'all' || filter === 'specter') && (
        <PricingSection
          title="Specter — Web & API Security Proxy"
          subtitle="Burp Suite alternative with native Rust proxy speed, unthrottled Intruder fuzzing, and OAST collaborator."
          plans={SPECTER_PRODUCT.plans}
          billingCycle={billingCycle}
          onBillingCycleChange={onBillingCycleChange}
          onSelectPlan={onSelectPlan}
        />
      )}

      {(filter === 'all' || filter === 'maxploit') && (
        <div className="border-t border-white/10 bg-[#0C0F15]">
          <PricingSection
            title="Maxploit — Offensive Exploitation Framework"
            subtitle="Metasploit alternative with deterministic CVE execution, syscall payload evasion, and C2 pivoting."
            plans={MAXPLOIT_PRODUCT.plans}
            billingCycle={billingCycle}
            onBillingCycleChange={onBillingCycleChange}
            onSelectPlan={onSelectPlan}
          />
        </div>
      )}

      {(filter === 'all' || filter === 'bundle') && (
        <div className="border-t border-white/10">
          <PricingSection
            title="Red Team Suite Bundles"
            subtitle="Combine Specter and Maxploit under one subscription with shared SOCKS5 proxy-to-pivot integration."
            plans={BUNDLE_PLANS}
            billingCycle={billingCycle}
            onBillingCycleChange={onBillingCycleChange}
            onSelectPlan={onSelectPlan}
          />
        </div>
      )}

      {/* How USDT Payment Works */}
      <section className="mx-auto max-w-[1200px] px-6 pt-8">
        <div className="rounded-xl border border-white/10 bg-[#11151D] p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-white">
            USDT Payment &amp; Verification Flow
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PAYMENT_STEPS.map((item) => (
              <div key={item.step} className="space-y-2">
                <p className="font-mono text-xs font-semibold text-blue-400 tabular-nums">
                  {item.step}.
                </p>
                <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                <p className="text-xs leading-relaxed text-slate-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
