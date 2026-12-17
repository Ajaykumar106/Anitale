import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { EDITORIAL_GUIDES, getGuideBySlug } from '@/data/guides';
import { InteractiveChecklist } from '@/components/guides/InteractiveChecklist';
import { SpoilerBlock } from '@/components/guides/SpoilerBlock';
import { ArrowLeft, BookOpen, Calendar, Clock, HelpCircle, Search, Tv, User } from 'lucide-react';
import { Button } from '@/components/ui/button';

export async function generateStaticParams() {
  return EDITORIAL_GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return {};

  return {
    title: guide.title,
    description: guide.subtitle,
    keywords: guide.keywords,
    openGraph: {
      title: guide.title,
      description: guide.subtitle,
      images: [{ url: guide.coverImage }],
      type: 'article',
    },
  };
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();

  const relatedGuides = EDITORIAL_GUIDES.filter((g) => g.slug !== guide.slug).slice(0, 3);

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.title,
    description: guide.subtitle,
    image: guide.coverImage,
    author: {
      '@type': 'Organization',
      name: guide.author,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Anitale',
    },
  };

  const faqSchema =
    guide.faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: guide.faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          })),
        }
      : null;

  return (
    <article className="container max-w-5xl mx-auto px-4 py-8 md:py-12 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema).replace(/</g, '\\u003c') }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, '\\u003c') }}
        />
      )}

      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/guides"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All Guides
        </Link>
        <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-primary/15 text-primary border border-primary/25">
          {guide.category}
        </span>
      </div>

      {/* Article Hero */}
      <header className="space-y-6">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-foreground leading-tight">
          {guide.title}
        </h1>
        <p className="text-lg text-muted-foreground leading-relaxed">{guide.subtitle}</p>

        <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-muted-foreground border-y border-border py-3">
          <span className="inline-flex items-center gap-1.5">
            <User className="w-4 h-4 text-primary" />
            {guide.author}
          </span>
          <span>•</span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-primary" />
            Updated {guide.updatedAt}
          </span>
          <span>•</span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-primary" />
            {guide.readTime}
          </span>
        </div>

        <div className="relative w-full aspect-[21/9] rounded-3xl overflow-hidden border border-border shadow-xl bg-zinc-900">
          <img
            src={guide.coverImage}
            alt={guide.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        </div>
      </header>

      {/* Quick Verdict Box */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {guide.quickVerdict.map((fact) => (
          <div
            key={fact.label}
            className="rounded-2xl border border-border bg-card p-4 space-y-1 shadow-xs"
          >
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
              {fact.label}
            </div>
            <div className="text-sm sm:text-base font-bold text-foreground">{fact.value}</div>
          </div>
        ))}
      </section>

      {/* Summary + Table of Contents */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6 space-y-3 shadow-xs">
          <div className="text-xs font-bold uppercase tracking-wider text-primary">
            TL;DR Overview
          </div>
          <p className="text-base text-foreground leading-relaxed">{guide.summary}</p>
          {guide.relatedMediaHref && guide.relatedMediaTitle && (
            <div className="pt-2">
              <Link href={guide.relatedMediaHref}>
                <Button variant="outline" size="sm" className="gap-2 rounded-xl border-primary/30 bg-primary/10 text-primary hover:bg-primary/20">
                  <Tv className="w-4 h-4" />
                  Check {guide.relatedMediaTitle} Cast, Ratings & OTT Platforms
                </Button>
              </Link>
            </div>
          )}
        </div>

        <nav className="rounded-2xl border border-border bg-card p-6 space-y-3 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-foreground">
            <BookOpen className="w-4 h-4 text-primary" />
            In This Guide
          </div>
          <ul className="space-y-2 text-sm">
            {guide.sections.map((section, idx) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="text-muted-foreground hover:text-primary transition-colors flex items-start gap-2"
                >
                  <span className="font-mono text-xs text-primary mt-0.5">{idx + 1}.</span>
                  <span>{section.heading}</span>
                </a>
              </li>
            ))}
            {guide.checklist && (
              <li>
                <a
                  href="#interactive-checklist"
                  className="text-emerald-500 hover:underline flex items-start gap-2 font-medium"
                >
                  <span className="font-mono text-xs mt-0.5">★</span>
                  <span>Interactive Watch Checklist</span>
                </a>
              </li>
            )}
          </ul>
        </nav>
      </section>

      {/* Main Editorial Sections */}
      <div className="space-y-10">
        {guide.sections.map((section) => (
          <section key={section.id} id={section.id} className="space-y-4 scroll-mt-20">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
              {section.heading}
            </h2>
            <div className="space-y-4 text-base sm:text-lg text-muted-foreground leading-relaxed">
              {section.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            {section.bullets && section.bullets.length > 0 && (
              <ul className="space-y-2.5 rounded-2xl border border-border bg-card p-5">
                {section.bullets.map((bullet, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm sm:text-base text-foreground">
                    <span className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            )}
            {section.spoilerTitle && section.spoilerBody && (
              <SpoilerBlock title={section.spoilerTitle} body={section.spoilerBody} />
            )}
          </section>
        ))}
      </div>

      {/* Interactive Checklist */}
      {guide.checklist && guide.checklist.length > 0 && (
        <section id="interactive-checklist" className="scroll-mt-20">
          <InteractiveChecklist
            guideSlug={guide.slug}
            title={guide.checklistTitle}
            description={guide.checklistDescription}
            items={guide.checklist}
          />
        </section>
      )}

      {/* FAQ Section */}
      {guide.faqs.length > 0 && (
        <section className="space-y-4 pt-4">
          <div className="flex items-center gap-2 text-2xl font-bold text-foreground">
            <HelpCircle className="w-6 h-6 text-primary" />
            <h2>Frequently Asked Questions</h2>
          </div>
          <div className="space-y-3">
            {guide.faqs.map((faq, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-border bg-card p-5 space-y-2"
              >
                <h3 className="font-bold text-foreground text-base sm:text-lg">{faq.question}</h3>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* More Guides */}
      <section className="border-t border-border pt-8 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-bold text-foreground">More Anitale Guides</h2>
          <Link href="/search" className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline">
            <Search className="w-4 h-4" />
            Search Any Title
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {relatedGuides.map((rg) => (
            <Link
              key={rg.slug}
              href={`/guides/${rg.slug}`}
              className="rounded-2xl border border-border bg-card hover:border-primary/50 p-4 space-y-2 transition-colors"
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                {rg.category}
              </span>
              <h3 className="font-bold text-sm text-foreground line-clamp-2">{rg.title}</h3>
              <p className="text-xs text-muted-foreground">{rg.readTime}</p>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
