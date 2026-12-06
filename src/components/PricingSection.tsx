import { Check } from 'lucide-react';
import type { BillingCycle, PricingTier } from '../data/products';
import { calculatePlanPrice } from '../utils/validation';

interface PricingSectionProps {
  title: string;
  subtitle: string;
  plans: PricingTier[];
  billingCycle: BillingCycle;
  onBillingCycleChange: (cycle: BillingCycle) => void;
  onSelectPlan: (plan: PricingTier, cycle: BillingCycle) => void;
}

export function PricingSection({
  title,
  subtitle,
  plans,
  billingCycle,
  onBillingCycleChange,
  onSelectPlan,
}: PricingSectionProps) {
  return (
    <section id="pricing" className="mx-auto max-w-[1200px] px-6 py-16">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2 max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {title}
          </h2>
          <p className="text-sm leading-relaxed text-slate-400 sm:text-base">{subtitle}</p>
        </div>

        {/* Interactive segmented control for billing cycle */}
        <div
          role="group"
          aria-label="Billing interval"
          className="inline-flex items-center gap-1 self-start rounded-lg border border-white/10 bg-[#11151D] p-1"
        >
          <button
            type="button"
            onClick={() => onBillingCycleChange('monthly')}
            className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              billingCycle === 'monthly'
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => onBillingCycleChange('annual')}
            className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              billingCycle === 'annual'
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Annual (20% Off)
          </button>
        </div>
      </div>

      <div
        className={`mt-10 grid gap-6 ${
          plans.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'
        } items-stretch`}
      >
        {plans.map((tier) => {
          const pricing = calculatePlanPrice(tier.monthlyUsdt, billingCycle);
          return (
            <article
              key={tier.id}
              className={`flex flex-col justify-between rounded-xl border p-6 transition-colors ${
                tier.highlighted
                  ? 'border-blue-500/70 bg-[#141A24]'
                  : 'border-white/10 bg-[#11151D]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-3 text-xs text-slate-400">
                  <span>{tier.productName}</span>
                  {tier.highlighted && (
                    <span className="font-semibold text-blue-400">Recommended</span>
                  )}
                </div>

                <h3 className="mt-2 font-display text-xl font-bold text-white">{tier.name}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400 min-h-[42px]">
                  {tier.tagline}
                </p>

                <div className="mt-6 border-y border-white/10 py-5">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-3xl font-semibold tracking-tight text-white tabular-nums">
                      {pricing.totalUsdt} USDT
                    </span>
                    <span className="text-xs text-slate-400">
                      / {billingCycle === 'annual' ? 'year' : 'month'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-400 tabular-nums">
                    {billingCycle === 'annual'
                      ? `${pricing.monthlyEquivalentUsdt} USDT/mo equivalent · Save ${pricing.savingsUsdt} USDT`
                      : tier.seatLabel}
                  </p>
                  {billingCycle === 'annual' && (
                    <p className="mt-0.5 text-xs text-slate-500">{tier.seatLabel}</p>
                  )}
                </div>

                <ul className="mt-6 space-y-3">
                  {tier.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-slate-300">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onSelectPlan(tier, billingCycle)}
                className={`mt-8 w-full rounded-lg px-4 py-3 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                  tier.highlighted
                    ? 'bg-blue-600 text-white hover:bg-blue-500'
                    : 'border border-white/15 bg-[#171C27] text-slate-100 hover:bg-[#1F2635]'
                }`}
              >
                Select {tier.name} · {pricing.totalUsdt} USDT
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
