import { useCallback, useEffect, useMemo, useState } from 'react';
import initialGalleryItems, {
  type GalleryCategory,
  type GalleryManifestItem,
} from 'virtual:gallery-manifest';

const CATEGORY_ORDER: GalleryCategory[] = [
  'Boilers',
  'Heat Pumps',
  'Leak Detection',
  'Pipework',
  'Bathrooms',
  'Cylinders',
  'Heating',
  'Commercial',
];

export function useGalleryManifest() {
  const [photos, setPhotos] = useState<GalleryManifestItem[]>(initialGalleryItems);
  const [failedIds, setFailedIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    let active = true;
    fetch('/gallery-manifest.json', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: GalleryManifestItem[] | { items?: GalleryManifestItem[] } | null) => {
        if (!active || !data) return;
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data.items)
            ? data.items
            : null;
        if (list) {
          setPhotos(list);
        }
      })
      .catch(() => {
        // Keep bundled manifest
      });

    return () => {
      active = false;
    };
  }, []);

  const markFailed = useCallback((id: string) => {
    setFailedIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  const validPhotos = useMemo(
    () => photos.filter((item) => !failedIds.has(item.id)),
    [photos, failedIds]
  );

  const categories = useMemo(() => {
    const present = new Set(validPhotos.map((p) => p.category));
    const ordered = CATEGORY_ORDER.filter((cat) => present.has(cat));
    return validPhotos.length > 0 ? ['All', ...ordered] : [];
  }, [validPhotos]);

  const featuredPhotos = useMemo(() => {
    const explicitlyFeatured = validPhotos.filter((p) => p.featured);
    if (explicitlyFeatured.length >= 8) {
      return explicitlyFeatured.slice(0, 8);
    }
    const rest = validPhotos.filter((p) => !p.featured);
    return [...explicitlyFeatured, ...rest].slice(0, 8);
  }, [validPhotos]);

  return {
    validPhotos,
    categories,
    featuredPhotos,
    markFailed,
  };
}
