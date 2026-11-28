import { DEFAULT_SITE_CONFIG, type SiteConfig } from '../siteConfig';
import { normalizeHex } from './theme';

export interface RejectedField {
  key: string;
  reason: string;
}

export interface ConfigApplyResult {
  config: SiteConfig;
  applied: string[];
  rejected: RejectedField[];
}

const MAX_STRING_LEN = 2000;

export function buildTelHref(phoneLink?: string, phoneDisplay?: string): string {
  const raw = (phoneLink && phoneLink.trim()) || (phoneDisplay && phoneDisplay.trim()) || '';
  if (!raw) return '';
  const cleaned = raw.replace(/[^0-9+]/g, '');
  if (!/[0-9]/.test(cleaned)) return '';
  return `tel:${cleaned}`;
}

export function buildMailtoHref(email?: string): string {
  const trimmed = (email || '').trim();
  if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return '';
  return `mailto:${trimmed}`;
}

export function isValidImageSrc(value: string): boolean {
  const v = value.trim();
  if (v === '') return true;
  if (v.startsWith('/') && !v.startsWith('//')) return true;
  try {
    const parsed = new URL(v);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidLinkUrl(value: string): boolean {
  const v = value.trim();
  if (v === '') return true;
  if (v.startsWith('#') || (v.startsWith('/') && !v.startsWith('//'))) return true;
  if (v.startsWith('tel:')) {
    return /^tel:[0-9+]+$/.test(v.replace(/[\s()-]/g, ''));
  }
  if (v.startsWith('mailto:')) {
    return /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  }
  try {
    const parsed = new URL(v);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidPhoneLinkValue(value: string): boolean {
  const v = value.trim();
  if (v === '') return true;
  const withoutPrefix = v.startsWith('tel:') ? v.slice(4) : v;
  const cleaned = withoutPrefix.replace(/[\s()-]/g, '');
  return /^[+0-9]+$/.test(cleaned) && /[0-9]/.test(cleaned);
}

type FieldRule = {
  kind: 'string' | 'image' | 'url' | 'email' | 'phoneLink' | 'color' | 'rating';
  maxLength?: number;
};

const LEAF_SCHEMA: Record<string, FieldRule> = {
  'details.businessName': { kind: 'string', maxLength: 120 },
  'details.logoText': { kind: 'string', maxLength: 120 },
  'details.header.logoImage': { kind: 'image', maxLength: 500 },
  'details.header.phoneNumber': { kind: 'string', maxLength: 40 },
  'details.header.phoneLink': { kind: 'phoneLink', maxLength: 40 },
  'details.hero.title': { kind: 'string', maxLength: 120 },
  'details.hero.description': { kind: 'string', maxLength: 600 },
  'details.hero.image': { kind: 'image', maxLength: 500 },
  'details.hero.imageAlt': { kind: 'string', maxLength: 200 },
  'details.voiceWidget.line1': { kind: 'string', maxLength: 80 },
  'details.voiceWidget.businessNameLine': { kind: 'string', maxLength: 120 },
  'details.voiceWidget.roleLabelLine': { kind: 'string', maxLength: 80 },
  'details.voiceWidget.avatarImage': { kind: 'image', maxLength: 500 },
  'details.voiceWidget.avatarAlt': { kind: 'string', maxLength: 200 },
  'details.about.headingHighlight': { kind: 'string', maxLength: 120 },
  'details.about.description': { kind: 'string', maxLength: 2000 },
  'details.about.badgeValue': { kind: 'string', maxLength: 24 },
  'details.about.badgeLabel': { kind: 'string', maxLength: 80 },
  'details.about.mainImage': { kind: 'image', maxLength: 500 },
  'details.about.mainImageAlt': { kind: 'string', maxLength: 200 },
  'details.about.secondaryImage': { kind: 'image', maxLength: 500 },
  'details.about.secondaryImageAlt': { kind: 'string', maxLength: 200 },
  'details.builtToLast.description': { kind: 'string', maxLength: 600 },
  'details.builtToLast.mainImage': { kind: 'image', maxLength: 500 },
  'details.builtToLast.mainImageAlt': { kind: 'string', maxLength: 200 },
  'details.builtToLast.secondaryImage': { kind: 'image', maxLength: 500 },
  'details.builtToLast.secondaryImageAlt': { kind: 'string', maxLength: 200 },
  'details.whatWeDo.description': { kind: 'string', maxLength: 600 },
  'details.whatWeDo.image1': { kind: 'image', maxLength: 500 },
  'details.whatWeDo.image1Alt': { kind: 'string', maxLength: 200 },
  'details.whatWeDo.image2': { kind: 'image', maxLength: 500 },
  'details.whatWeDo.image2Alt': { kind: 'string', maxLength: 200 },
  'details.whatWeDo.image3': { kind: 'image', maxLength: 500 },
  'details.whatWeDo.image3Alt': { kind: 'string', maxLength: 200 },
  'details.emergency.heading': { kind: 'string', maxLength: 140 },
  'details.emergency.description': { kind: 'string', maxLength: 600 },
  'details.emergency.button1Label': { kind: 'string', maxLength: 60 },
  'details.emergency.button1Phone': { kind: 'string', maxLength: 40 },
  'details.emergency.button2Label': { kind: 'string', maxLength: 60 },
  'details.emergency.button2Phone': { kind: 'string', maxLength: 40 },
  'details.reviews.headingHighlight': { kind: 'string', maxLength: 80 },
  'details.reviews.ratingScore': { kind: 'string', maxLength: 16 },
  'details.reviews.ratingCaption': { kind: 'string', maxLength: 120 },
  'details.ourWork.description': { kind: 'string', maxLength: 400 },
  'details.ourWork.buttonLabel': { kind: 'string', maxLength: 60 },
  'details.ourWork.buttonLink': { kind: 'url', maxLength: 500 },
  'details.quote.intro': { kind: 'string', maxLength: 600 },
  'details.quote.phone1': { kind: 'string', maxLength: 40 },
  'details.quote.phone2': { kind: 'string', maxLength: 40 },
  'details.quote.email': { kind: 'email', maxLength: 160 },
  'details.faq.heading': { kind: 'string', maxLength: 120 },
  'details.faq.description': { kind: 'string', maxLength: 400 },
  'details.faq.image1': { kind: 'image', maxLength: 500 },
  'details.faq.image1Alt': { kind: 'string', maxLength: 200 },
  'details.faq.image2': { kind: 'image', maxLength: 500 },
  'details.faq.image2Alt': { kind: 'string', maxLength: 200 },
  'details.findUs.mapQuery': { kind: 'string', maxLength: 300 },
  'details.findUs.address': { kind: 'string', maxLength: 240 },
  'details.findUs.phone': { kind: 'string', maxLength: 40 },
  'details.findUs.email': { kind: 'email', maxLength: 160 },
  'details.findUs.openingHours': { kind: 'string', maxLength: 160 },
  'details.footer.closingHighlight': { kind: 'string', maxLength: 80 },
  'details.footer.serviceArea': { kind: 'string', maxLength: 400 },
  'details.footer.about': { kind: 'string', maxLength: 400 },
  'details.footer.contactPhone': { kind: 'string', maxLength: 40 },
  'details.footer.contactEmail': { kind: 'email', maxLength: 160 },
  'details.footer.logoImage': { kind: 'image', maxLength: 500 },
  'theme.colors.primary': { kind: 'color', maxLength: 16 },
};

type ListSchema = {
  kind: 'stringList' | 'objectList';
  maxItems: number;
  fields?: Record<string, FieldRule>;
};

const LIST_SCHEMA: Record<string, ListSchema> = {
  'details.ticker.items': { kind: 'stringList', maxItems: 24 },
  'details.about.cards': {
    kind: 'objectList',
    maxItems: 4,
    fields: {
      title: { kind: 'string', maxLength: 80 },
      description: { kind: 'string', maxLength: 240 },
    },
  },
  'details.builtToLast.stats': {
    kind: 'objectList',
    maxItems: 3,
    fields: {
      value: { kind: 'string', maxLength: 24 },
      label: { kind: 'string', maxLength: 80 },
    },
  },
  'details.whatWeDo.services': { kind: 'stringList', maxItems: 16 },
  'details.process.cards': {
    kind: 'objectList',
    maxItems: 3,
    fields: {
      title: { kind: 'string', maxLength: 80 },
      description: { kind: 'string', maxLength: 300 },
      image: { kind: 'image', maxLength: 500 },
      imageAlt: { kind: 'string', maxLength: 200 },
    },
  },
  'details.reviews.items': {
    kind: 'objectList',
    maxItems: 30,
    fields: {
      author: { kind: 'string', maxLength: 80 },
      quote: { kind: 'string', maxLength: 600 },
      rating: { kind: 'rating' },
    },
  },
  'details.certifications': { kind: 'stringList', maxItems: 16 },
  'details.ourWork.galleryImages': {
    kind: 'objectList',
    maxItems: 60,
    fields: {
      src: { kind: 'image', maxLength: 500 },
      alt: { kind: 'string', maxLength: 200 },
    },
  },
  'details.faq.items': {
    kind: 'objectList',
    maxItems: 20,
    fields: {
      question: { kind: 'string', maxLength: 200 },
      answer: { kind: 'string', maxLength: 1000 },
    },
  },
};

function validateValue(
  key: string,
  value: unknown,
  rule: FieldRule
): { ok: true; value: string | number | undefined } | { ok: false; reason: string } {
  if (rule.kind === 'rating') {
    if (value === undefined || value === null || value === '') {
      return { ok: true, value: undefined };
    }
    const num = typeof value === 'number' ? value : Number(value);
    if (!Number.isFinite(num) || num < 1 || num > 5) {
      return { ok: false, reason: 'Rating must be between 1 and 5' };
    }
    return { ok: true, value: Math.round(num) };
  }

  if (typeof value !== 'string') {
    return { ok: false, reason: 'Expected string value' };
  }

  const maxLen = Math.min(rule.maxLength ?? MAX_STRING_LEN, MAX_STRING_LEN);
  if (value.length > maxLen) {
    return { ok: false, reason: `Exceeds max length (${maxLen})` };
  }

  if (rule.kind === 'image') {
    if (!isValidImageSrc(value)) {
      return { ok: false, reason: 'Image must be an https URL or / path' };
    }
    return { ok: true, value: value.trim() };
  }

  if (rule.kind === 'url') {
    if (!isValidLinkUrl(value)) {
      return { ok: false, reason: 'Invalid URL protocol' };
    }
    return { ok: true, value: value.trim() };
  }

  if (rule.kind === 'email') {
    const trimmed = value.trim();
    if (trimmed !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return { ok: false, reason: 'Invalid email address' };
    }
    return { ok: true, value: trimmed };
  }

  if (rule.kind === 'phoneLink') {
    if (!isValidPhoneLinkValue(value)) {
      return { ok: false, reason: 'Phone link must contain digits and + only' };
    }
    return { ok: true, value: value.trim() };
  }

  if (rule.kind === 'color') {
    const normalized = normalizeHex(value);
    if (!normalized) {
      return { ok: false, reason: 'Color must be #rgb or #rrggbb hex' };
    }
    return { ok: true, value: normalized };
  }

  return { ok: true, value };
}

function setByPath(target: Record<string, unknown>, path: string, value: unknown): void {
  const parts = path.split('.');
  let curr: Record<string, unknown> = target;
  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i];
    if (typeof curr[part] !== 'object' || curr[part] === null || Array.isArray(curr[part])) {
      curr[part] = {};
    }
    curr = curr[part] as Record<string, unknown>;
  }
  curr[parts[parts.length - 1]] = value;
}

function cloneDefault(): SiteConfig {
  return JSON.parse(JSON.stringify(DEFAULT_SITE_CONFIG)) as SiteConfig;
}

interface ParsedInput {
  leaves: Map<string, unknown>;
  lists: Map<string, unknown[]>;
  indexedLists: Map<string, Map<number, unknown>>;
  rejected: RejectedField[];
}

function parseListKey(key: string): { listKey: string; index: number; subKey?: string } | null {
  // Matches list[0], list[0].field, list.0, list.0.field
  for (const listKey of Object.keys(LIST_SCHEMA)) {
    if (!key.startsWith(listKey)) continue;
    const rest = key.slice(listKey.length);
    const bracketMatch = /^\[(\d+)\](?:\.([a-zA-Z0-9_]+))?$/.exec(rest);
    if (bracketMatch) {
      return {
        listKey,
        index: Number(bracketMatch[1]),
        subKey: bracketMatch[2],
      };
    }
    const dotMatch = /^\.(\d+)(?:\.([a-zA-Z0-9_]+))?$/.exec(rest);
    if (dotMatch) {
      return {
        listKey,
        index: Number(dotMatch[1]),
        subKey: dotMatch[2],
      };
    }
  }
  return null;
}

function collectFlatAndNested(raw: unknown): ParsedInput {
  const leaves = new Map<string, unknown>();
  const lists = new Map<string, unknown[]>();
  const indexedLists = new Map<string, Map<number, unknown>>();
  const rejected: RejectedField[] = [];

  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    rejected.push({ key: 'config', reason: 'Config payload must be an object' });
    return { leaves, lists, indexedLists, rejected };
  }

  const walk = (node: Record<string, unknown>, prefix: string) => {
    for (const [rawKey, val] of Object.entries(node)) {
      if (rawKey === '__proto__' || rawKey === 'constructor' || rawKey === 'prototype') {
        rejected.push({ key: rawKey, reason: 'Disallowed key' });
        continue;
      }

      const fullKey = prefix ? `${prefix}.${rawKey}` : rawKey;

      if (Object.prototype.hasOwnProperty.call(LIST_SCHEMA, fullKey)) {
        if (Array.isArray(val)) {
          lists.set(fullKey, val);
        } else {
          rejected.push({ key: fullKey, reason: 'Expected array' });
        }
        continue;
      }

      const listMatch = parseListKey(fullKey);
      if (listMatch) {
        let indexMap = indexedLists.get(listMatch.listKey);
        if (!indexMap) {
          indexMap = new Map<number, unknown>();
          indexedLists.set(listMatch.listKey, indexMap);
        }
        if (listMatch.subKey) {
          const existing = (indexMap.get(listMatch.index) as Record<string, unknown>) || {};
          existing[listMatch.subKey] = val;
          indexMap.set(listMatch.index, existing);
        } else {
          indexMap.set(listMatch.index, val);
        }
        continue;
      }

      if (Object.prototype.hasOwnProperty.call(LEAF_SCHEMA, fullKey)) {
        leaves.set(fullKey, val);
        continue;
      }

      if (typeof val === 'object' && val !== null && !Array.isArray(val)) {
        // Check if prefix could lead to valid schema keys
        const hasChildPrefix =
          Object.keys(LEAF_SCHEMA).some((k) => k.startsWith(`${fullKey}.`)) ||
          Object.keys(LIST_SCHEMA).some((k) => k.startsWith(`${fullKey}.`));
        if (hasChildPrefix) {
          walk(val as Record<string, unknown>, fullKey);
        } else {
          rejected.push({ key: fullKey, reason: 'Unknown key' });
        }
        continue;
      }

      rejected.push({ key: fullKey, reason: 'Unknown key' });
    }
  };

  walk(raw as Record<string, unknown>, '');
  return { leaves, lists, indexedLists, rejected };
}

export function applyIncomingConfig(
  rawConfig: unknown,
  baseConfig?: SiteConfig
): ConfigApplyResult {
  const next = baseConfig ? (JSON.parse(JSON.stringify(baseConfig)) as SiteConfig) : cloneDefault();
  const applied: string[] = [];
  const { leaves, lists, indexedLists, rejected } = collectFlatAndNested(rawConfig);

  // Merge scalar leaves
  for (const [key, val] of leaves.entries()) {
    const rule = LEAF_SCHEMA[key];
    const check = validateValue(key, val, rule);
    if (!check.ok) {
      rejected.push({ key, reason: check.reason });
      continue;
    }
    setByPath(next as unknown as Record<string, unknown>, key, check.value);
    applied.push(key);
  }

  // Merge indexed flat keys into arrays (e.g. details.ticker.items[0])
  for (const [listKey, indexMap] of indexedLists.entries()) {
    if (lists.has(listKey)) continue;
    const sortedIndices = Array.from(indexMap.keys()).sort((a, b) => a - b);
    const arr = sortedIndices.map((idx) => indexMap.get(idx));
    lists.set(listKey, arr);
  }

  // Merge array lists (replace defaults)
  for (const [listKey, rawArr] of lists.entries()) {
    const schema = LIST_SCHEMA[listKey];
    const capped = rawArr.slice(0, schema.maxItems);

    if (schema.kind === 'stringList') {
      const validItems: string[] = [];
      capped.forEach((item, idx) => {
        const check = validateValue(`${listKey}[${idx}]`, item, {
          kind: 'string',
          maxLength: 200,
        });
        if (!check.ok) {
          rejected.push({ key: `${listKey}[${idx}]`, reason: check.reason });
        } else if (typeof check.value === 'string') {
          validItems.push(check.value);
        }
      });
      setByPath(next as unknown as Record<string, unknown>, listKey, validItems);
      applied.push(listKey);
    } else if (schema.kind === 'objectList' && schema.fields) {
      const validObjects: Record<string, unknown>[] = [];
      capped.forEach((rawItem, idx) => {
        if (typeof rawItem !== 'object' || rawItem === null || Array.isArray(rawItem)) {
          rejected.push({ key: `${listKey}[${idx}]`, reason: 'Expected object item' });
          return;
        }
        const itemObj = rawItem as Record<string, unknown>;
        const cleanObj: Record<string, unknown> = {};

        for (const [subKey, subVal] of Object.entries(itemObj)) {
          const fieldRule = schema.fields?.[subKey];
          if (!fieldRule) {
            rejected.push({ key: `${listKey}[${idx}].${subKey}`, reason: 'Unknown key' });
            continue;
          }
          const check = validateValue(`${listKey}[${idx}].${subKey}`, subVal, fieldRule);
          if (!check.ok) {
            rejected.push({ key: `${listKey}[${idx}].${subKey}`, reason: check.reason });
          } else if (check.value !== undefined) {
            cleanObj[subKey] = check.value;
          }
        }

        // Default missing required string fields to empty string
        for (const [reqKey, fieldRule] of Object.entries(schema.fields || {})) {
          if (fieldRule.kind !== 'rating' && cleanObj[reqKey] === undefined) {
            cleanObj[reqKey] = '';
          }
        }

        validObjects.push(cleanObj);
      });

      setByPath(next as unknown as Record<string, unknown>, listKey, validObjects);
      applied.push(listKey);
    }
  }

  return { config: next, applied, rejected };
}

const HOSTED_CONTACT_KEYS = [
  'details.header.phoneNumber',
  'details.header.phoneLink',
  'details.emergency.button1Phone',
  'details.emergency.button2Phone',
  'details.quote.phone1',
  'details.quote.phone2',
  'details.quote.email',
  'details.findUs.mapQuery',
  'details.findUs.address',
  'details.findUs.phone',
  'details.findUs.email',
  'details.findUs.openingHours',
  'details.footer.contactPhone',
  'details.footer.contactEmail',
] as const;

const HOSTED_IMAGE_KEYS = [
  'details.header.logoImage',
  'details.footer.logoImage',
  'details.hero.image',
  'details.voiceWidget.avatarImage',
  'details.about.mainImage',
  'details.about.secondaryImage',
  'details.builtToLast.mainImage',
  'details.builtToLast.secondaryImage',
  'details.whatWeDo.image1',
  'details.whatWeDo.image2',
  'details.whatWeDo.image3',
  'details.faq.image1',
  'details.faq.image2',
] as const;

function getByPath(source: Record<string, unknown>, path: string): unknown {
  const parts = path.split('.');
  let curr: unknown = source;
  for (const part of parts) {
    if (typeof curr !== 'object' || curr === null) return undefined;
    curr = (curr as Record<string, unknown>)[part];
  }
  return curr;
}

export function prepareHostedConfig(config: SiteConfig, applied: string[]): SiteConfig {
  const next = JSON.parse(JSON.stringify(config)) as SiteConfig;
  const appliedSet = new Set(applied);
  const record = next as unknown as Record<string, unknown>;

  for (const key of HOSTED_CONTACT_KEYS) {
    if (!appliedSet.has(key)) {
      setByPath(record, key, '');
    }
  }

  for (const key of HOSTED_IMAGE_KEYS) {
    const val = getByPath(record, key);
    if (!appliedSet.has(key) || (typeof val === 'string' && val.trim() === '/placeholder.svg')) {
      setByPath(record, key, '');
    }
  }

  if (!appliedSet.has('details.process.cards')) {
    next.details.process.cards = next.details.process.cards.map((card) => ({
      ...card,
      image: '',
      imageAlt: '',
    }));
  } else {
    next.details.process.cards = next.details.process.cards.map((card) => {
      const img = card.image.trim();
      return img === '/placeholder.svg' ? { ...card, image: '', imageAlt: '' } : card;
    });
  }

  if (!appliedSet.has('details.ourWork.galleryImages')) {
    next.details.ourWork.galleryImages = [];
  } else {
    next.details.ourWork.galleryImages = next.details.ourWork.galleryImages.filter((item) => {
      const src = item.src.trim();
      return src !== '' && src !== '/placeholder.svg';
    });
  }

  return next;
}

export type HostedResolution =
  | { mode: 'standard' }
  | { mode: 'loading' }
  | { mode: 'ok'; config: SiteConfig }
  | { mode: 'expired' }
  | { mode: 'invalid' };

const VALID_SLUG_RE = /^[a-z0-9]+(-[0-9]+)?$/;

export function detectHostedTarget():
  | { type: 'none' }
  | { type: 'invalid' }
  | { type: 'slug'; slug: string }
  | { type: 'token'; token: string } {
  if (typeof window === 'undefined') return { type: 'none' };

  const rawPath = window.location.pathname || '/';
  const trimmedPath = rawPath.replace(/^\/+|\/+$/g, '');

  if (
    trimmedPath &&
    trimmedPath !== 'index.html' &&
    trimmedPath !== 'oh-test.html'
  ) {
    if (
      trimmedPath.length >= 3 &&
      trimmedPath.length <= 60 &&
      VALID_SLUG_RE.test(trimmedPath)
    ) {
      return { type: 'slug', slug: trimmedPath };
    }
    return { type: 'invalid' };
  }

  const params = new URLSearchParams(window.location.search);
  const token = params.get('p');
  if (token !== null) {
    if (token.trim().length === 0) return { type: 'invalid' };
    return { type: 'token', token: token.trim() };
  }

  return { type: 'none' };
}

export async function fetchHostedPreview(
  target: { type: 'slug'; slug: string } | { type: 'token'; token: string }
): Promise<{ status: 'ok'; config: unknown } | { status: 'expired' } | { status: 'not_found' }> {
  const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/+$/, '');
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

  if (!supabaseUrl || !supabaseAnonKey) {
    return { status: 'not_found' };
  }

  const rpcName =
    target.type === 'slug' ? 'get_website_preview_by_slug' : 'get_website_preview';
  const body =
    target.type === 'slug'
      ? JSON.stringify({ p_slug: target.slug })
      : JSON.stringify({ p_token: target.token });

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/rpc/${rpcName}`, {
      method: 'POST',
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json',
      },
      body,
      signal: controller.signal,
    });

    if (!res.ok) {
      return { status: 'not_found' };
    }

    const data = (await res.json()) as { status?: string; config?: unknown };
    if (data?.status === 'ok' && data.config) {
      return { status: 'ok', config: data.config };
    }
    if (data?.status === 'expired') {
      return { status: 'expired' };
    }
    return { status: 'not_found' };
  } catch {
    return { status: 'not_found' };
  } finally {
    window.clearTimeout(timeoutId);
  }
}
