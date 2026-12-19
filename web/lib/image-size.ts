import { IMAGE_SIZES } from './content.generated';

/**
 * Pixel size of an image in `public/`, read from its header at build time, so
 * article images can go through next/image (responsive srcset, WebP/AVIF,
 * reserved space so nothing jumps as they load) without every post having to
 * spell out a width and height. Handles PNG, JPEG, WebP and GIF; anything else,
 * or a file that isn't there, returns null and the caller falls back to <img>.
 * Server-only (`node:fs`).
 */

import { type ImageSize } from './image-header';

export type { ImageSize };

const cache = new Map<string, ImageSize | null>();

export function publicImageSize(src: string): ImageSize | null {
  if (!src.startsWith('/') || src.startsWith('//')) return null;
  const clean = src.split(/[?#]/)[0];
  if (cache.has(clean)) return cache.get(clean) ?? null;

  // Sizes are bundled by scripts/gen-content.ts (no filesystem on Workers).
  const size: ImageSize | null = IMAGE_SIZES[clean] ?? null;
  cache.set(clean, size);
  return size;
}
