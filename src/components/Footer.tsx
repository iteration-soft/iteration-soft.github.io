import { ExternalLink, Sparkles } from 'lucide-react';
import type { AppRoute } from './Navbar';
import { SITE_CONFIG } from '../config/siteConfig';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <>
      {/* Light-themed Iteration Lab Card Section before the dark footer */}
      <section className="bg-[#FAFAFC] py-14 px-6 border-t border-slate-200">
        <div className="mx-auto max-w-[1200px]">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-8 sm:p-10 shadow-sm transition-all hover:shadow-md flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
              {/* Iteration Lab Spiral Logo & CAD Cover attached images */}
              <div className="flex items-center gap-3 shrink-0">
                <div className="relative h-16 w-16 overflow-hidden rounded-2xl border border-slate-200 bg-[#0B0E14] shadow-md flex items-center justify-center p-1">
                  <img
                    src="/public/assets/iterationlab/spiral_logo.png"
                    alt="Iteration Lab spiral logo"
                    className="h-full w-full object-contain rounded-xl"
                  />
                </div>
                <div className="relative h-16 w-24 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                  <img
                    src="/public/assets/iterationlab/cad_spiral.png"
                    alt="CAD spiral schematic cover"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h3 className="font-display text-xl font-bold text-slate-900">Iteration Lab</h3>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-0.5 text-xs font-semibold text-slate-700">
                    <Sparkles className="h-3 w-3 text-blue-600" />
                    Engineering &amp; Research
                  </span>
                </div>
                <p className="text-sm text-slate-600 max-w-xl leading-relaxed">
                  Developed &amp; Maintained by <strong className="text-slate-900 font-semibold">MD IKRAMUL HOQUE ARIK</strong>. Explore our core repositories and subhosted hubs.
                </p>
                <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs font-mono text-slate-500">
                  <span>GitHub: theiterationlab.github.io</span>
                  <span>·</span>
                  <span>Subhosted: iterationlab.l.cd</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
              <a
                href="https://theiterationlab.github.io"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-slate-800"
              >
                <span>theiterationlab.github.io</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="https://iterationlab.l.cd"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 shadow-sm transition-colors hover:bg-slate-50"
              >
                <span>iterationlab.l.cd</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Main Footer */}
      <footer className="border-t border-white/10 bg-[#090B0F]">
        <div className="mx-auto max-w-[1200px] px-6 py-12">
          <div className="grid gap-10 md:grid-cols-4">
            <div className="md:col-span-2 space-y-3">
              <span className="font-display text-base font-bold tracking-tight text-slate-100">
                Iteration Soft
              </span>
              <p className="max-w-md text-sm leading-relaxed text-slate-400">
                Independent security engineering studio building native tools for web application
                assessment and offensive operations. Licensed exclusively for authorized testing.
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-semibold tracking-wide text-slate-300">Software</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('/specter')}
                    className="hover:text-white transition-colors"
                  >
                    Specter Web Proxy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('/maxploit')}
                    className="hover:text-white transition-colors"
                  >
                    Maxploit Framework
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('/pricing')}
                    className="hover:text-white transition-colors"
                  >
                    Pricing &amp; Bundles
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-semibold tracking-wide text-slate-300">Account &amp; Billing</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('/auth')}
                    className="hover:text-white transition-colors"
                  >
                    Gmail Sign In / Register
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('/account')}
                    className="hover:text-white transition-colors"
                  >
                    Subscriptions &amp; Licenses
                  </button>
                </li>
                <li>
                  <a
                    href={SITE_CONFIG.telegramSupportUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    Telegram Payment Verification
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 Iteration Soft. Developed &amp; Maintained by MD IKRAMUL HOQUE ARIK via{' '}
              <a
                href="https://theiterationlab.github.io"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-300 hover:text-white underline underline-offset-2"
              >
                Iteration Lab
              </a>
            </p>
            <p>Specter · Maxploit · Authorized Security Testing Only</p>
          </div>
        </div>
      </footer>
    </>
  );
}
