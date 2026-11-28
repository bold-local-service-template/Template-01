import fs from 'fs';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';

export type GalleryCategory =
  | 'Boilers'
  | 'Heat Pumps'
  | 'Leak Detection'
  | 'Pipework'
  | 'Bathrooms'
  | 'Cylinders'
  | 'Heating'
  | 'Commercial';

export interface GalleryManifestItem {
  id: string;
  filename: string;
  src: string;
  webpSrc?: string;
  thumbSrc?: string;
  thumbWebpSrc?: string;
  fullSrc?: string;
  fullWebpSrc?: string;
  category: GalleryCategory;
  alt: string;
  featured?: boolean;
  width?: number;
  height?: number;
  isBeforeAfter?: boolean;
  beforeSrc?: string;
  beforeWebpSrc?: string;
  afterSrc?: string;
  afterWebpSrc?: string;
}

const IMAGE_EXT_RE = /\.(webp|jpe?g|png)$/i;

function readImageDimensions(filePath: string): { width: number; height: number } | null {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(65536);
    const bytesRead = fs.readSync(fd, buf, 0, buf.length, 0);
    fs.closeSync(fd);
    if (bytesRead < 24) return null;

    // PNG: signature 89 50 4E 47, IHDR width@16, height@20
    if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
      return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    }

    // WEBP: RIFF....WEBP
    if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
      const chunk = buf.toString('ascii', 12, 16);
      if (chunk === 'VP8X' && bytesRead >= 30) {
        const w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
        const h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
        return { width: w, height: h };
      }
      if (chunk === 'VP8 ' && bytesRead >= 30) {
        const w = buf.readUInt16LE(26) & 0x3fff;
        const h = buf.readUInt16LE(28) & 0x3fff;
        return { width: w, height: h };
      }
      if (chunk === 'VP8L' && bytesRead >= 25) {
        const bits = buf.readUInt32LE(21);
        const w = (bits & 0x3fff) + 1;
        const h = ((bits >> 14) & 0x3fff) + 1;
        return { width: w, height: h };
      }
    }

    // JPEG: scan SOF markers
    if (buf[0] === 0xff && buf[1] === 0xd8) {
      let offset = 2;
      while (offset + 9 < bytesRead) {
        if (buf[offset] !== 0xff) break;
        const marker = buf[offset + 1];
        if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
          return {
            height: buf.readUInt16BE(offset + 5),
            width: buf.readUInt16BE(offset + 7),
          };
        }
        const segLen = buf.readUInt16BE(offset + 2);
        if (segLen < 2) break;
        offset += 2 + segLen;
      }
    }
  } catch {
    return null;
  }
  return null;
}

function resolveCategoryAndAlt(filename: string): {
  category: GalleryCategory;
  alt: string;
} | null {
  const cleaned = filename
    .toLowerCase()
    .replace(/^(featured|before|after)[-_]+/i, '')
    .replace(/^(featured|before|after)[-_]+/i, '');

  if (cleaned.startsWith('boilers-') || cleaned.startsWith('boiler-')) {
    return {
      category: 'Boilers',
      alt: 'Oil boiler installed outside a house',
    };
  }
  if (
    cleaned.startsWith('heatpump-') ||
    cleaned.startsWith('heatpumps-') ||
    cleaned.startsWith('heat-pump-') ||
    cleaned.startsWith('heat-pumps-')
  ) {
    return {
      category: 'Heat Pumps',
      alt: 'Air source heat pump unit',
    };
  }
  if (cleaned.startsWith('leak-') || cleaned.startsWith('leaks-')) {
    return {
      category: 'Leak Detection',
      alt: 'Thermal camera used for leak detection',
    };
  }
  if (cleaned.startsWith('pipework-') || cleaned.startsWith('pipes-') || cleaned.startsWith('pipe-')) {
    return {
      category: 'Pipework',
      alt: 'Copper pipework and cylinders',
    };
  }
  if (cleaned.startsWith('bathroom-') || cleaned.startsWith('bathrooms-')) {
    return {
      category: 'Bathrooms',
      alt: 'Bathroom plumbing and renovation work',
    };
  }
  if (cleaned.startsWith('cylinder-') || cleaned.startsWith('cylinders-')) {
    return {
      category: 'Cylinders',
      alt: 'Hot water cylinder and copper pipework',
    };
  }
  if (cleaned.startsWith('commercial-')) {
    return {
      category: 'Commercial',
      alt: 'Commercial plumbing and heating pipework',
    };
  }
  if (
    cleaned.startsWith('radiator-') ||
    cleaned.startsWith('radiators-') ||
    cleaned.startsWith('underfloor-') ||
    cleaned.startsWith('heating-')
  ) {
    return {
      category: 'Heating',
      alt: 'Heating pipework and manifold installation',
    };
  }
  return null;
}

function collectFilesByBase(dirPath: string): Map<string, { webp?: string; fallback?: string }> {
  const map = new Map<string, { webp?: string; fallback?: string }>();
  if (!fs.existsSync(dirPath)) return map;

  const files = fs
    .readdirSync(dirPath)
    .filter((f) => !f.startsWith('.') && IMAGE_EXT_RE.test(f))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));

  for (const file of files) {
    const ext = path.extname(file).toLowerCase();
    const base = path.basename(file, path.extname(file));
    const entry = map.get(base) || {};
    if (ext === '.webp') {
      entry.webp = file;
    } else if (!entry.fallback) {
      entry.fallback = file;
    }
    map.set(base, entry);
  }
  return map;
}

function scanGalleryFolder(galleryDir: string): GalleryManifestItem[] {
  if (!fs.existsSync(galleryDir)) {
    return [];
  }

  const rootMap = collectFilesByBase(galleryDir);
  const thumbsMap = collectFilesByBase(path.join(galleryDir, 'thumbs'));
  const fullMap = collectFilesByBase(path.join(galleryDir, 'full'));

  // Include bases present only in full/ or thumbs/ as well as root
  const allBases = new Set<string>([...rootMap.keys(), ...fullMap.keys(), ...thumbsMap.keys()]);
  const sortedBases = Array.from(allBases).sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
  );

  // Detect before-/after- pairs sharing a stem (e.g. before-boiler-01 & after-boiler-01)
  const pairedStems = new Set<string>();
  const beforeSet = new Set<string>();
  const afterSet = new Set<string>();
  for (const base of sortedBases) {
    const lower = base.toLowerCase();
    if (lower.startsWith('before-')) beforeSet.add(lower.slice(7));
    if (lower.startsWith('after-')) afterSet.add(lower.slice(6));
  }
  for (const stem of beforeSet) {
    if (afterSet.has(stem)) pairedStems.add(stem);
  }

  const resolvedUrl = (subdir: string, file?: string) =>
    file
      ? `/gallery/${subdir ? `${subdir}/` : ''}${encodeURIComponent(file)}`
      : undefined;

  const buildUrlsForBase = (base: string) => {
    const root = rootMap.get(base);
    const thumb = thumbsMap.get(base);
    const full = fullMap.get(base);

    const primaryFile = root?.webp || root?.fallback || full?.webp || full?.fallback || thumb?.webp || thumb?.fallback;
    const srcFile = root?.fallback || root?.webp || full?.fallback || full?.webp || thumb?.fallback || thumb?.webp;
    const srcSub = root ? '' : full ? 'full' : 'thumbs';

    const dimsFile =
      root?.fallback || root?.webp
        ? path.join(galleryDir, (root.fallback || root.webp)!)
        : thumb?.webp || thumb?.fallback
          ? path.join(galleryDir, 'thumbs', (thumb.webp || thumb.fallback)!)
          : full?.webp || full?.fallback
            ? path.join(galleryDir, 'full', (full.webp || full.fallback)!)
            : null;
    const dims = dimsFile ? readImageDimensions(dimsFile) : null;

    return {
      primaryFile,
      src: resolvedUrl(srcSub, srcFile),
      webpSrc: root?.webp ? resolvedUrl('', root.webp) : undefined,
      thumbSrc: thumb?.fallback ? resolvedUrl('thumbs', thumb.fallback) : undefined,
      thumbWebpSrc: thumb?.webp ? resolvedUrl('thumbs', thumb.webp) : undefined,
      fullSrc: full?.fallback ? resolvedUrl('full', full.fallback) : undefined,
      fullWebpSrc: full?.webp ? resolvedUrl('full', full.webp) : undefined,
      dims,
    };
  };

  const items: GalleryManifestItem[] = [];
  const emittedPairs = new Set<string>();

  for (const base of sortedBases) {
    const lower = base.toLowerCase();

    if (lower.startsWith('before-') || lower.startsWith('after-')) {
      const stem = lower.startsWith('before-') ? lower.slice(7) : lower.slice(6);
      if (pairedStems.has(stem)) {
        if (emittedPairs.has(stem)) continue;
        emittedPairs.add(stem);

        const beforeBase = sortedBases.find((b) => b.toLowerCase() === `before-${stem}`)!;
        const afterBase = sortedBases.find((b) => b.toLowerCase() === `after-${stem}`)!;
        const beforeUrls = buildUrlsForBase(beforeBase);
        const afterUrls = buildUrlsForBase(afterBase);
        if (!beforeUrls.src || !afterUrls.src) continue;

        const meta = resolveCategoryAndAlt(afterUrls.primaryFile || afterBase);
        if (!meta) continue;

        items.push({
          id: `pair-${stem}`,
          filename: afterUrls.primaryFile || afterBase,
          src: afterUrls.thumbSrc || afterUrls.src,
          webpSrc: afterUrls.thumbWebpSrc || afterUrls.webpSrc,
          thumbSrc: afterUrls.thumbSrc,
          thumbWebpSrc: afterUrls.thumbWebpSrc,
          fullSrc: afterUrls.fullSrc || afterUrls.src,
          fullWebpSrc: afterUrls.fullWebpSrc || afterUrls.webpSrc,
          category: meta.category,
          alt: meta.alt,
          featured: /(^|[-_])featured([-_.]|$)/i.test(stem),
          width: afterUrls.dims?.width || beforeUrls.dims?.width,
          height: afterUrls.dims?.height || beforeUrls.dims?.height,
          isBeforeAfter: true,
          beforeSrc: beforeUrls.thumbSrc || beforeUrls.src,
          beforeWebpSrc: beforeUrls.thumbWebpSrc || beforeUrls.webpSrc,
          afterSrc: afterUrls.thumbSrc || afterUrls.src,
          afterWebpSrc: afterUrls.thumbWebpSrc || afterUrls.webpSrc,
        });
        continue;
      }
    }

    const urls = buildUrlsForBase(base);
    if (!urls.primaryFile || !urls.src) continue;

    const meta = resolveCategoryAndAlt(urls.primaryFile);
    if (!meta) continue;

    items.push({
      id: base,
      filename: urls.primaryFile,
      src: urls.src,
      webpSrc: urls.webpSrc,
      thumbSrc: urls.thumbSrc,
      thumbWebpSrc: urls.thumbWebpSrc,
      fullSrc: urls.fullSrc,
      fullWebpSrc: urls.fullWebpSrc,
      category: meta.category,
      alt: meta.alt,
      featured: /(^|[-_])featured([-_.]|$)/i.test(base),
      width: urls.dims?.width,
      height: urls.dims?.height,
    });
  }

  return items;
}

function galleryManifestPlugin(): Plugin {
  const virtualModuleId = 'virtual:gallery-manifest';
  const resolvedVirtualModuleId = '\0' + virtualModuleId;
  const galleryDir = path.resolve(__dirname, 'public/gallery');

  return {
    name: 'rsm-gallery-manifest',
    resolveId(id) {
      if (id === virtualModuleId) {
        return resolvedVirtualModuleId;
      }
      return undefined;
    },
    load(id) {
      if (id === resolvedVirtualModuleId) {
        const items = scanGalleryFolder(galleryDir);
        return `export default ${JSON.stringify(items)};`;
      }
      return undefined;
    },
    configureServer(server) {
      const serveManifest = (_req: unknown, res: { setHeader: (k: string, v: string) => void; end: (b: string) => void }) => {
        const items = scanGalleryFolder(galleryDir);
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Cache-Control', 'no-store');
        res.end(JSON.stringify(items));
      };
      server.middlewares.use('/gallery-manifest.json', serveManifest);
      server.middlewares.use('/gallery.json', serveManifest);
    },
    generateBundle() {
      const items = scanGalleryFolder(galleryDir);
      const json = JSON.stringify(items);
      this.emitFile({
        type: 'asset',
        fileName: 'gallery-manifest.json',
        source: json,
      });
      this.emitFile({
        type: 'asset',
        fileName: 'gallery.json',
        source: json,
      });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), galleryManifestPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
