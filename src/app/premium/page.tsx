import { Metadata } from 'next';
import Link from 'next/link';
import { Check, Crown, ShieldCheck, Tv, Ban, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Anitale Pass (Membership) — Ad-Free Discovery & Subscriber Cinema',
  description:
    'Compare Anitale Free vs Anitale Live Pass. Unlock ad-free browsing, priority live stream requests, and subscriber cinema rooms.',
};

export default function PremiumPage() {
  const isCheckoutConfigured = Boolean(
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
  );

  return (
    <div className="container max-w-5xl mx-auto px-4 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/15 border border-amber-500/30 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-500">
          <Crown className="w-3.5 h-3.5" />
          Anitale Membership
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-foreground">
          Upgrade to Anitale Live Pass
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground">
          Enjoy a YouTube-Premium style experience: zero display ads, priority live broadcast rooms, and faster Hindi/English demand voting.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Free Tier */}
        <div className="rounded-3xl border border-border bg-card p-8 flex flex-col justify-between space-y-6 shadow-sm">
          <div className="space-y-4">
            <div>
              <div className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                Free Tier
              </div>
              <div className="text-4xl font-extrabold text-foreground mt-2">
                ₹0 <span className="text-sm font-normal text-muted-foreground">/ forever</span>
              </div>
            </div>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                Full access to Watch Orders &amp; Filler Skippers
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                Regional India &amp; US OTT availability finder
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                Match Tonight duo picker &amp; public Live Room 1
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                Includes break sponsor slots during scheduled live streams
              </li>
            </ul>
          </div>

          <Link href="/live">
            <Button variant="outline" className="w-full rounded-xl h-11 font-bold">
              Continue with Free Tier
            </Button>
          </Link>
        </div>

        {/* Paid Pass */}
        <div className="rounded-3xl border-2 border-amber-500/60 bg-card p-8 flex flex-col justify-between space-y-6 shadow-xl relative">
          <span className="absolute -top-3 right-6 px-3 py-1 rounded-full bg-amber-500 text-black text-xs font-extrabold uppercase tracking-wider">
            Most Popular
          </span>

          <div className="space-y-4">
            <div>
              <div className="text-sm font-bold uppercase tracking-wider text-amber-500">
                Anitale Live Pass
              </div>
              <div className="text-4xl font-extrabold text-foreground mt-2">
                ₹49 <span className="text-sm font-normal text-muted-foreground">/ month</span>
              </div>
            </div>
            <ul className="space-y-3 text-sm text-foreground">
              <li className="flex items-center gap-2.5">
                <Ban className="w-4 h-4 text-amber-500 shrink-0" />
                Zero break sponsor banners across live streams &amp; guides
              </li>
              <li className="flex items-center gap-2.5">
                <Tv className="w-4 h-4 text-amber-500 shrink-0" />
                Full access to Subscriber Cinema Hall live streams
              </li>
              <li className="flex items-center gap-2.5">
                <Zap className="w-4 h-4 text-amber-500 shrink-0" />
                Priority weight on Movie &amp; Hindi Dub Live Demands
              </li>
              <li className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-amber-500 shrink-0" />
                Cancel anytime • UPI, Cards &amp; NetBanking ready
              </li>
            </ul>
          </div>

          {isCheckoutConfigured ? (
            <Button className="w-full rounded-xl h-11 font-bold bg-amber-500 hover:bg-amber-400 text-black">
              Activate Anitale Pass (₹49/mo)
            </Button>
          ) : (
            <div className="space-y-2">
              <Link href="/live">
                <Button className="w-full rounded-xl h-11 font-bold bg-amber-500 hover:bg-amber-400 text-black">
                  Preview Subscriber Hall on /live
                </Button>
              </Link>
              <p className="text-[11px] text-center text-muted-foreground">
                Payment gateway ready: add Razorpay (`NEXT_PUBLIC_RAZORPAY_KEY_ID`) or Stripe keys in `.env` when ready to accept live UPI/card billing.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
