/**
 * Local photos live in public/images as .jpg (kept for share cards: every chat app previews
 * JPEG) plus WebP copies at 320px, 640px and full width for the page itself. The widths
 * below are the full-size files' real widths, so the browser picks the right file.
 * Regenerate the WebP files with any tool at the same names if a photo changes.
 */
const fullWidth: Record<string, number> = {
  "dashcam-device": 1152,
  "dashcam-road": 1280,
  "helmet-camera": 1152,
  "helmet-intercom": 1152,
  "helmet-ride": 1280,
  "night-ride": 1280,
};

type ImageSource = { src: string; srcSet?: string };

/** `<img {...responsiveImage(src)} sizes="…">`: WebP with sizes for local photos; any other URL as is. */
export function responsiveImage(src: string): ImageSource {
  const match = /^\/images\/([\w-]+)\.jpg$/.exec(src);
  const width = match ? fullWidth[match[1]] : undefined;
  if (!match || !width) {
    return { src };
  }
  const base = `/images/${match[1]}`;
  return {
    src: `${base}.webp`,
    srcSet: `${base}-320.webp 320w, ${base}-640.webp 640w, ${base}.webp ${width}w`,
  };
}
