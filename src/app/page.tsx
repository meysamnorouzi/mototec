import type { Metadata } from "next";

import { FaqList } from "@/components/faq-list";
import { Hero } from "@/components/hero";
import { FeaturedRail, HomeCategories, HomeGuides, NewestProducts } from "@/components/home-live";
import { CtaBand, HowToOrder, InstagramBlock, WhyMototec } from "@/components/home-static";
import { Manifesto } from "@/components/manifesto";
import { RacingTape } from "@/components/marquee";
import { SectionHeading } from "@/components/section-heading";
import { homeOpenGraph } from "@/lib/seo";
import { site } from "@/lib/site";
import { homeFaqs } from "@/lib/storefront";

// Only the home page is canonical to "/": set here, not in the layout, so no other page inherits it.
export const metadata: Metadata = {
  title: { absolute: site.homeTitle },
  alternates: { canonical: "/" },
  openGraph: { ...homeOpenGraph, url: "/" },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: homeFaqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <Hero />
      <RacingTape />
      <HomeCategories />
      <FeaturedRail />
      <Manifesto />
      <WhyMototec />
      <NewestProducts />
      <HowToOrder />
      <InstagramBlock />
      <HomeGuides />

      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:py-28 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHeading
            index="08"
            eyebrow="FAQ"
            title={
              <>
                سوالات <span className="fire-text">پرتکرار</span>
              </>
            }
            description="جواب سوالت این‌جا نبود؟ یک پیام کافی است."
          />
        </div>
        <FaqList items={[...homeFaqs]} idPrefix="home-faq" />
      </section>

      <CtaBand />
    </>
  );
}
