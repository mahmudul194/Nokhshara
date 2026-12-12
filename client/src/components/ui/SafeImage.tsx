'use client';

import { useEffect, useState } from 'react';
import Image, { type ImageProps } from 'next/image';

const BLUR_SVG =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iOTAwIiBoZWlnaHQ9IjEyMDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0iI0Y0RjNFRiIvPjwvc3ZnPg==';

const FALLBACK_SRC = '/images/products/shirt-1.webp';

function isAllowedImageSrc(src: ImageProps['src']): boolean {
  if (typeof src !== 'string') return Boolean(src);
  if (!src) return false;
  if (src.startsWith('/') || src.startsWith('data:')) return true;
  try {
    const { hostname } = new URL(src);
    return hostname.endsWith('.supabase.co') || hostname === 'localhost' || hostname === '127.0.0.1';
  } catch {
    return false;
  }
}

export function SafeImage({
  src,
  alt,
  fallbackSrc = FALLBACK_SRC,
  priority,
  loading,
  ...props
}: ImageProps & { fallbackSrc?: string }) {
  const safeInitial = isAllowedImageSrc(src) ? src : fallbackSrc;
  const [imgSrc, setImgSrc] = useState<ImageProps['src']>(safeInitial);

  useEffect(() => {
    setImgSrc(isAllowedImageSrc(src) ? src : fallbackSrc);
  }, [src, fallbackSrc]);

  return (
    <Image
      {...props}
      src={imgSrc}
      alt={alt}
      priority={priority}
      loading={priority ? undefined : loading ?? 'lazy'}
      placeholder="blur"
      blurDataURL={BLUR_SVG}
      onError={() => {
        if (imgSrc !== fallbackSrc) setImgSrc(fallbackSrc);
      }}
    />
  );
}
