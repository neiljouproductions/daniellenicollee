import manifest from '../data/media-manifest.json';

type Entry = { w: number; h: number };
const m = manifest as Record<string, Entry>;

export type Slug = keyof typeof manifest;

/** Resolve a curated photo into src/srcset/dimensions (see scripts/optimize.mjs). */
export function photo(slug: string) {
  const e = m[slug];
  if (!e) throw new Error(`Unknown media slug: ${slug}`);
  const landscape = e.w > e.h;
  const smW = landscape ? 900 : Math.round((e.w * 1100) / e.h);
  return {
    src: `/media/${slug}.webp`,
    srcset: `/media/${slug}-sm.webp ${smW}w, /media/${slug}.webp ${e.w}w`,
    width: e.w,
    height: e.h,
  };
}
