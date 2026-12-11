import { ArrowIcon } from "@/components/icons";
import { formatDate } from "@/lib/format";
import type { Post } from "@/lib/types";
import { responsiveImage } from "@/lib/images";

export function PostCard({ post, large = false }: { post: Post; large?: boolean }) {
  const category = post.categories[0]?.name;
  const date = formatDate(post.date);

  return (
    <article data-tilt="4" className="spot group relative h-full overflow-hidden rounded-[1.75rem] bg-carbon">
      <a href={`/blog/${post.slug}/`} className="flex h-full flex-col">
        <div className={`relative overflow-hidden bg-steel ${large ? "aspect-[16/10]" : "aspect-[16/11]"}`}>
          {post.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.image.src}
              srcSet={post.image.srcSet}
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              width={post.image.width}
              height={post.image.height}
              alt={post.image.alt || post.title}
              loading="lazy"
              decoding="async"
              className="shot h-full w-full object-cover"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img {...responsiveImage("/images/helmet-ride.jpg")} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" alt="" loading="lazy" decoding="async" className="shot h-full w-full object-cover opacity-50" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-carbon via-transparent to-transparent" />
          {category ? (
            <span className="glass absolute right-4 top-4 rounded-full px-3 py-1 text-[11px] text-white/85">{category}</span>
          ) : null}
        </div>
        <div className="flex flex-1 flex-col gap-3 p-6">
          {date ? <p className="font-tech text-[11px] tracking-wider text-dim">{date}</p> : null}
          <h3 className={`font-bold leading-8 transition group-hover:text-ember ${large ? "text-xl sm:text-2xl" : "text-lg"}`}>
            {post.title}
          </h3>
          <p className="line-clamp-2 text-sm leading-7 text-mute">{post.excerpt}</p>
          <span className="mt-auto flex items-center gap-2 pt-2 text-sm text-fire">
            ادامه مطلب
            <ArrowIcon size={16} className="arrow" />
          </span>
        </div>
      </a>
    </article>
  );
}

export function FeaturedPost({ post }: { post: Post }) {
  return (
    <a
      href={`/blog/${post.slug}/`}
      data-tilt="3"
      className="spot group relative grid overflow-hidden rounded-[2rem] bg-carbon lg:grid-cols-2"
    >
      <div className="relative aspect-[16/10] overflow-hidden lg:aspect-auto lg:min-h-[26rem]">
        {post.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.image.src}
            srcSet={post.image.srcSet}
            sizes="(min-width: 1024px) 50vw, 100vw"
            width={post.image.width}
            height={post.image.height}
            alt={post.image.alt || post.title}
            decoding="async"
            className="shot absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img {...responsiveImage("/images/helmet-ride.jpg")} sizes="(min-width: 1024px) 50vw, 100vw" alt="" decoding="async" className="shot absolute inset-0 h-full w-full object-cover opacity-60" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-carbon to-transparent lg:bg-gradient-to-l" />
      </div>
      <div className="relative flex flex-col justify-center p-7 sm:p-12">
        <p className="hud text-[10px] text-fire">تازه‌ترین نوشته</p>
        <h2 className="mt-4 text-2xl font-black leading-[1.5] transition group-hover:text-ember sm:text-4xl">{post.title}</h2>
        <p className="mt-4 line-clamp-3 text-sm leading-8 text-mute">{post.excerpt}</p>
        <p className="mt-6 flex items-center gap-4 text-xs text-white/45">
          {post.categories[0] ? <span className="chip px-3 py-1 text-[11px]">{post.categories[0].name}</span> : null}
          <span>{formatDate(post.date)}</span>
        </p>
        <span className="mt-8 flex items-center gap-2 text-sm font-bold text-fire">
          خواندن مطلب
          <ArrowIcon size={16} className="arrow" />
        </span>
      </div>
    </a>
  );
}

export function PostGrid({ posts }: { posts: Post[] }) {
  if (posts.length === 0) {
    return (
      <div className="surface rounded-[1.75rem] px-6 py-20 text-center">
        <p className="text-lg font-bold">نوشته‌ای در این بخش نیست</p>
        <p className="mt-2 text-sm text-mute">با انتشار مطلب در وردپرس، همین‌جا نمایش داده می‌شود.</p>
      </div>
    );
  }

  return (
    <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {posts.map((post, index) => (
        <li key={post.id} data-reveal style={{ "--d": `${(index % 3) * 100}ms` } as React.CSSProperties}>
          <PostCard post={post} />
        </li>
      ))}
    </ul>
  );
}
