import { ArrowRight, Check } from 'lucide-react';
import { useState } from 'react';
import type { BillingCycle, PricingTier, SoftwareProduct } from '../data/products';
import { MediaFrame } from './MediaFrame';
import { PricingSection } from './PricingSection';

interface ProductPageProps {
  product: SoftwareProduct;
  billingCycle: BillingCycle;
  onBillingCycleChange: (cycle: BillingCycle) => void;
  onSelectPlan: (plan: PricingTier, cycle: BillingCycle) => void;
}

export function ProductPage({
  product,
  billingCycle,
  onBillingCycleChange,
  onSelectPlan,
}: ProductPageProps) {
  const [activeShotIndex, setActiveShotIndex] = useState(0);
  const currentShot = product.screenshots[activeShotIndex] ?? product.screenshots[0];

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div>
      {/* Product Hero */}
      <section className="mx-auto max-w-[1200px] px-6 pt-12 pb-12 lg:pt-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="flex flex-col justify-center lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="font-semibold text-blue-400">{product.name}</span>
              <span aria-hidden="true">·</span>
              <span>{product.alternativeTo}</span>
            </div>

            <h1
              className="mt-3 font-display font-bold tracking-tight text-white leading-[1.08]"
              style={{ fontSize: 'clamp(2.25rem, 3.8vw, 3.25rem)', textWrap: 'balance' }}
            >
              {product.headline}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300">{product.subheadline}</p>
            <p className="mt-3 text-xs text-slate-400">
              {product.releaseInfo} · {product.supportedPlatforms}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => scrollToSection('pricing')}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
              >
                <span>Choose {product.name} Plan</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('screenshots')}
                className="inline-flex items-center rounded-lg border border-white/15 bg-[#12161F] px-5 py-3 text-sm font-medium text-slate-200 transition-colors hover:bg-[#191F2C] whitespace-nowrap shrink-0"
              >
                Inspect Screenshots
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <MediaFrame
              src={product.heroImage}
              alt={product.heroAlt}
              title={`${product.name} Primary Workspace`}
              imgClassName="aspect-video w-full object-contain bg-[#0B0E14]"
            />
          </div>
        </div>

        {/* 4-column benchmark bar */}
        <div className="mt-10 grid grid-cols-2 gap-4 rounded-xl border border-white/10 bg-[#11151D] p-5 sm:grid-cols-4">
          {product.metrics.map((m) => (
            <div key={m.label} className="space-y-1">
              <p className="text-xs text-slate-400">{m.label}</p>
              <p className="font-mono text-lg font-semibold text-white tabular-nums">{m.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Screenshots Gallery */}
      <section id="screenshots" className="border-t border-white/10 bg-[#0C0F15] py-16">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl space-y-2">
              <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {product.name} Workspace Screenshots
              </h2>
              <p className="text-sm text-slate-400 sm:text-base">
                Inspect real operator workflows across core modules before selecting your license.
              </p>
            </div>

            <div
              role="tablist"
              aria-label={`${product.name} screenshot modules`}
              className="inline-flex items-center gap-1 self-start rounded-lg border border-white/10 bg-[#11151D] p-1"
            >
              {product.screenshots.map((shot, idx) => (
                <button
                  key={shot.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeShotIndex}
                  onClick={() => setActiveShotIndex(idx)}
                  className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    idx === activeShotIndex
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {shot.moduleTag}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 rounded-xl border border-white/10 bg-[#11151D] p-4 sm:p-6">
            <MediaFrame
              src={currentShot.imagePath}
              alt={currentShot.alt}
              title={currentShot.title}
              imgClassName="aspect-video"
            />
            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
              <div>
                <h3 className="font-display text-lg font-semibold text-white">
                  {currentShot.title}
                </h3>
                <p className="mt-1 max-w-3xl text-sm leading-relaxed text-slate-400">
                  {currentShot.caption}
                </p>
              </div>
              <span className="text-xs font-mono text-slate-400 shrink-0 tabular-nums">
                View {activeShotIndex + 1} of {product.screenshots.length}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Detailed Feature List */}
      <section className="mx-auto max-w-[1200px] px-6 py-16">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Complete Feature Architecture
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400 sm:text-base">
            Every subsystem in {product.name} is built for deterministic, repeatable security
            operations.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {product.features.map((feat) => (
            <article
              key={feat.code}
              className="rounded-xl border border-white/10 bg-[#11151D] p-6"
            >
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="font-mono font-semibold text-blue-400 tabular-nums">
                  {feat.code}.
                </span>
                <span>{feat.category}</span>
              </div>
              <h3 className="mt-2 font-display text-lg font-semibold text-white">{feat.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{feat.summary}</p>

              <ul className="mt-5 space-y-2 border-t border-white/10 pt-4">
                {feat.specs.map((spec) => (
                  <li key={spec} className="flex items-start gap-2.5 text-sm text-slate-300">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Side-by-Side Comparison Table */}
      <section className="border-t border-white/10 bg-[#0C0F15] py-16">
        <div className="mx-auto max-w-[1200px] px-6">
          <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {product.comparisonTitle}
          </h2>
          <div className="mt-8 overflow-x-auto rounded-xl border border-white/10 bg-[#11151D]">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-[#151A24] text-xs font-semibold text-slate-300">
                  <th className="px-6 py-4">Capability</th>
                  <th className="px-6 py-4 text-blue-400">{product.name}</th>
                  <th className="px-6 py-4 text-slate-400">{product.legacyCompetitorName}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {product.comparisonRows.map((row) => (
                  <tr key={row.capability} className="hover:bg-white/[0.02]">
                    <td className="px-6 py-4 font-medium text-white">{row.capability}</td>
                    <td className="px-6 py-4 text-slate-200">{row.ours}</td>
                    <td className="px-6 py-4 text-slate-400">{row.legacy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Pricing Table */}
      <PricingSection
        title={`${product.name} Paid Plans`}
        subtitle={`Select your ${product.name} tier below. Checkout uses direct USDT transfer with 30-minute manual & Telegram verification.`}
        plans={product.plans}
        billingCycle={billingCycle}
        onBillingCycleChange={onBillingCycleChange}
        onSelectPlan={onSelectPlan}
      />
    </div>
  );
}
