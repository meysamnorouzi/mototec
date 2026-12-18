"use client";

import { useEffect } from "react";

import { ClockIcon, InstagramIcon, PhoneIcon } from "@/components/icons";
import { LiveNotice } from "@/components/live-notice";
import { PageHeader } from "@/components/page-header";
import { FeaturedPost, PostCard, PostGrid } from "@/components/post-card";
import { SectionHeading } from "@/components/section-heading";
import { formatDate, formatNumber } from "@/lib/format";
import { sanitizeRichText } from "@/lib/html";
import { loadPostCategoryTree, loadPosts } from "@/lib/live";
import { sectionSlug } from "@/lib/path";
import { postCategoryTrail, readingMinutes, relatedPosts } from "@/lib/posts";
import { optionalContact, site } from "@/lib/site";
import { visibleTopics } from "@/lib/storefront";
import type { Category } from "@/lib/types";
import { useLive } from "@/lib/use-live";
import { useLocationPath } from "@/lib/use-location-path";

function loadJournal() {
  return Promise.all([loadPosts(), loadPostCategoryTree()] as const);
}

export function BlogLive() {
  const path = useLocationPath();
  const { data, error } = useLive(loadJournal);

  if (error) return <LiveNotice status="error" />;
  if (!path || !data) return <LiveNotice status="loading" />;

  const [posts, categories] = data;
  const slug = sectionSlug(path, "/blog");
  if (slug && slug !== "category") return <Article slug={slug} posts={posts} categories={categories} />;

  const [lead, ...rest] = posts;

  return (
    <>
      <PageHeader
        eyebrow="Blog · بلاگ"
        title="از جاده و مسیر"
        description="راهنمای خرید، نکته‌های نصب و استفاده و هر چیزی که یک موتورسوار باید بداند."
        image="/images/helmet-ride.jpg"
        imageAlt="موتورسوار در مسیر"
        compact
      >
        <CategoryChips categories={categories} />
      </PageHeader>
      <div className="mx-auto max-w-7xl px-5 py-12 sm:py-16">
        {lead ? (
          <div data-reveal className="mb-5">
            <FeaturedPost post={lead} />
          </div>
        ) : null}
        {rest.length > 0 || !lead ? <PostGrid posts={rest} /> : null}
      </div>
    </>
  );
}

function Article({
  slug,
  posts,
  categories,
}: {
  slug: string;
  posts: Awaited<ReturnType<typeof loadPosts>>;
  categories: Category[];
}) {
  const post = posts.find((item) => item.slug === slug) ?? null;

  useEffect(() => {
    if (!post) return;
    document.title = `${post.title} | ${site.nameFa}`;
  }, [post]);

  if (!post) {
    return (
      <PageHeader
        eyebrow="بلاگ"
        title="این نوشته پیدا نشد"
        description="اگر تازه منتشر شده، صفحه را یک‌بار تازه کنید."
        image="/images/helmet-ride.jpg"
        compact
      />
    );
  }

  const related = relatedPosts(posts, post);
  const primary = post.categories[0];
  const trail = primary ? postCategoryTrail(categories, primary.slug) : [];
  const content = sanitizeRichText(post.content);
  const minutes = readingMinutes(post);

  return (
    <>
      <PageHeader
        eyebrow={primary?.name || "بلاگ"}
        title={post.title}
        image={post.image?.src || "/images/helmet-ride.jpg"}
        imageAlt={post.image?.alt || post.title}
        crumbs={[
          { href: "/", label: "خانه" },
          { href: "/blog/", label: "بلاگ" },
          ...trail.map((item) => ({ href: `/blog/category/${item.slug}/`, label: item.name })),
          { label: post.title },
        ]}
      >
        <p className="flex flex-wrap items-center gap-4 text-sm text-white/60">
          {post.author ? <span>{post.author}</span> : null}
          {post.date ? <span>{formatDate(post.date)}</span> : null}
          <span className="flex items-center gap-1.5">
            <ClockIcon size={16} className="text-fire" />
            {formatNumber(minutes)} دقیقه مطالعه
          </span>
        </p>
      </PageHeader>

      <div className="fixed inset-x-0 top-0 z-[55] h-[3px]" aria-hidden>
        <div className="scroll-progress h-full bg-gradient-to-l from-gold via-fire to-blaze" />
      </div>

      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:py-20 lg:grid-cols-[1fr_18rem]">
        <article className="mx-auto w-full max-w-3xl">
          {content ? (
            <div className="rich-text text-[15px] leading-9 sm:text-base sm:leading-[2.1]" dangerouslySetInnerHTML={{ __html: content }} />
          ) : null}
          {post.categories.length > 0 ? (
            <ul className="mt-12 flex flex-wrap gap-2 border-t border-white/5 pt-8">
              {post.categories.map((category) => (
                <li key={category.id}>
                  <a href={`/blog/category/${category.slug}/`} className="chip">
                    #{category.name}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </article>

        <aside className="lg:sticky lg:top-28 lg:self-start" data-ga-area="blog_post_sidebar">
          <div className="surface rounded-[1.75rem] p-6">
            <p className="hud text-[10px] text-fire">مشاوره رایگان</p>
            <p className="mt-3 text-lg font-bold leading-8">برای انتخاب گجت مناسب سؤال داری؟</p>
            <p className="mt-2 text-sm leading-7 text-mute">مدل موتور و کلاهت را بگو تا بهترین گزینه را پیشنهاد کنیم.</p>
            <div className="mt-5 flex flex-col gap-2">
              <a href={`tel:${site.phoneTel}`} className="btn btn-fire px-4 py-3 text-sm">
                <PhoneIcon size={16} />
                {site.phoneDisplay}
              </a>
              <a href={optionalContact.instagram} target="_blank" rel="noreferrer" className="btn btn-ghost px-4 py-3 text-sm">
                <InstagramIcon size={16} />
                دایرکت اینستاگرام
              </a>
            </div>
          </div>
        </aside>
      </div>

      {related.length > 0 ? (
        <section className="mx-auto max-w-7xl px-5 pb-24">
          <SectionHeading
            eyebrow="Keep reading"
            title={
              <>
                نوشته‌های <span className="fire-text">دیگر</span>
              </>
            }
            href="/blog"
            linkLabel="همه نوشته‌ها"
          />
          <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {related.map((item, index) => (
              <li key={item.id} data-reveal style={{ "--d": `${index * 100}ms` } as React.CSSProperties}>
                <PostCard post={item} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}

function CategoryChips({ categories }: { categories: Category[] }) {
  const chips = flatten(visibleTopics(categories));
  if (chips.length === 0) return null;

  return (
    <ul className="flex flex-wrap gap-2">
      {chips.map((category) => (
        <li key={category.id}>
          <a href={`/blog/category/${category.slug}/`} className="chip glass">
            {category.name}
          </a>
        </li>
      ))}
    </ul>
  );
}

function flatten(categories: Category[]): Category[] {
  return categories.flatMap((category) => [category, ...flatten(category.children)]);
}
