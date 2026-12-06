import { ArrowRight, Check } from 'lucide-react';
import {
  BUNDLE_PLANS,
  HERO_WORKSTATION_IMAGE,
  MAXPLOIT_PRODUCT,
  SPECTER_PRODUCT,
  type BillingCycle,
  type PricingTier,
} from '../data/products';
import { MediaFrame } from './MediaFrame';
import type { AppRoute } from './Navbar';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
  onSelectPlan: (plan: PricingTier, cycle: BillingCycle) => void;
}

const SUITE_BENCHMARKS = [
  { label: 'Specter Proxy Latency', value: '< 0.4 ms' },
  { label: 'Maxploit Exploit Modules', value: '2,800+' },
  { label: 'Concurrent Fuzzing Pool', value: '15,000 req/s' },
  { label: 'Crypto Settlement', value: 'USDT · 30m Verify' },
];

const ENGINEERING_PILLARS = [
  {
    number: '01',
    title: 'Native Memory-Safe Performance',
    description:
      'Both Specter and Maxploit replace bloated legacy runtimes with compiled Rust and systems-level concurrency, opening projects in under a second.',
  },
  {
    number: '02',
    title: 'Unified Proxy-to-Pivot Bridge',
    description:
      'Route Specter web inspection traffic directly through active Maxploit SOCKS5 post-exploitation tunnels without manual proxychains configuration.',
  },
  {
    number: '03',
    title: 'Air-Gapped & Zero-Telemetry Architecture',
    description:
      'Run full assessments in isolated client labs with zero outbound analytics. Signed offline module bundles keep internal engagements confidential.',
  },
  {
    number: '04',
    title: 'Direct USDT Licensing & Fast Verification',
    description:
      'Skip corporate procurement delays. Register with Gmail, transfer USDT to the designated wallet, submit proof, and receive license verification within 30 minutes.',
  },
];

export function HomePage({ onNavigate, onSelectPlan }: HomePageProps) {
  const proBundle = BUNDLE_PLANS[0];

  return (
    <div>
      {/* Hero Section */}
      <section className="mx-auto max-w-[1200px] px-6 pt-14 pb-12 lg:pt-20 lg:pb-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-xs font-medium tracking-wide text-blue-400">
              Application Security · Offensive Exploitation
            </p>
            <h1
              className="mt-3 font-display font-bold tracking-tight text-white leading-[1.08]"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
            >
              Modern security software built for speed and precision.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300">
              Replace sluggish legacy proxies and bloated exploitation consoles with{' '}
              <strong className="font-semibold text-white">Specter</strong> and{' '}
              <strong className="font-semibold text-white">Maxploit</strong>—engineered from the
              ground up for penetration testers, bug bounty hunters, and red teams.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('/pricing')}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <span>View Plans &amp; Pricing</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/specter')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#12161F] px-5 py-3 text-sm font-medium text-slate-200 transition-colors hover:bg-[#191F2C] whitespace-nowrap shrink-0"
              >
                Explore Specter
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <MediaFrame
              src={HERO_WORKSTATION_IMAGE}
              alt="Security engineering workstation running Specter traffic inspection and Maxploit network topology"
              title="Specter & Maxploit Workstation"
              className="h-full"
              imgClassName="aspect-video lg:h-full"
            />
          </div>
        </div>

        {/* Full-width 4-column telemetry strip */}
        <div className="mt-10 grid grid-cols-2 gap-4 rounded-xl border border-white/10 bg-[#11151D] p-5 sm:grid-cols-4">
          {SUITE_BENCHMARKS.map((stat) => (
            <div key={stat.label} className="space-y-1">
              <p className="text-xs text-slate-400">{stat.label}</p>
              <p className="font-mono text-lg font-semibold text-white tabular-nums">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Dual Product Showcase */}
      <section className="border-t border-white/10 bg-[#0C0F15] py-16">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Two purpose-built platforms, one unified standard.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400 sm:text-base">
              Inspect every detail, architecture comparison, and paid licensing tier on each tool’s
              dedicated specification page.
            </p>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            {[SPECTER_PRODUCT, MAXPLOIT_PRODUCT].map((product) => (
              <article
                key={product.id}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#11151D] p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span>{product.alternativeTo}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-slate-300 tabular-nums">
                      From {product.plans[0].monthlyUsdt} USDT/mo
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-2xl font-bold text-white">
                    {product.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {product.subheadline}
                  </p>

                  <div className="mt-5">
                    <MediaFrame
                      src={product.heroImage}
                      alt={product.heroAlt}
                      title={`${product.name} Interface`}
                      imgClassName="aspect-video"
                    />
                  </div>

                  <ul className="mt-6 space-y-2.5">
                    {product.features.slice(0, 4).map((feat) => (
                      <li key={feat.code} className="flex items-start gap-2.5 text-sm text-slate-300">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
                        <span>
                          <strong className="font-medium text-white">{feat.title}:</strong>{' '}
                          {feat.specs[0]}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
                  <button
                    type="button"
                    onClick={() => onNavigate(product.id === 'specter' ? '/specter' : '/maxploit')}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
                  >
                    <span>Explore {product.name}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onSelectPlan(product.plans[1] ?? product.plans[0], 'monthly')
                    }
                    className="inline-flex items-center rounded-lg border border-white/15 bg-[#161C27] px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-[#1E2636] whitespace-nowrap shrink-0"
                  >
                    Buy {product.name} Pro
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Engineering Architecture Pillars */}
      <section className="mx-auto max-w-[1200px] px-6 py-16">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Engineered for operators who measure latency in milliseconds.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400 sm:text-base">
            Every workflow is built to eliminate thread stalls, manual proxychains friction, and
            opaque licensing hurdles.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {ENGINEERING_PILLARS.map((pillar) => (
            <div
              key={pillar.number}
              className="rounded-xl border border-white/10 bg-[#11151D] p-6"
            >
              <p className="font-mono text-xs font-semibold text-blue-400 tabular-nums">
                {pillar.number}.
              </p>
              <h3 className="mt-2 font-display text-lg font-semibold text-white">
                {pillar.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{pillar.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Conversion Banner for Red Team Bundle */}
      <section className="border-t border-white/10 bg-[#0C0F15] py-16">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="flex flex-col justify-between gap-8 rounded-xl border border-blue-500/40 bg-[#121824] p-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold text-blue-400">
                Combined Suite · Save 23 USDT Monthly
              </p>
              <h2 className="font-display text-2xl font-bold tracking-tight text-white">
                Deploy Specter Pro + Maxploit Pro together.
              </h2>
              <p className="text-sm leading-relaxed text-slate-300">
                Get both flagship platforms under one unified operator license for{' '}
                <span className="font-mono font-semibold text-white tabular-nums">
                  {proBundle.monthlyUsdt} USDT/month
                </span>
                . Settle directly via USDT and verify your license within 30 minutes.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onSelectPlan(proBundle, 'monthly')}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
              >
                <span>Purchase Suite Bundle</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/pricing')}
                className="inline-flex items-center rounded-lg border border-white/15 bg-[#171E2B] px-5 py-3 text-sm font-medium text-slate-200 transition-colors hover:bg-[#1F2838] whitespace-nowrap shrink-0"
              >
                Compare All Plans
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
