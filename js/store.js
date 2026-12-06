import {
  DEFAULT_SETTINGS,
  SEARCH_ENGINES,
  createDefaultCategories,
  findWallpaper,
} from './defaults.js';
import {normalizeLanguage} from './i18n.js';
import {TONE_IDS} from './tone-core.js';
import {THEMES, resolveTheme} from './themes.js';

/** v3 keeps the same bookmark shape as v2 and adds tone/mode/language. */
export const STORAGE_KEY = 'startpage.data.v3';
export const LEGACY_V2_KEY = 'startpage.data.v2';
export const LEGACY_KEY = 'bookmarksData';
export const EGG_KEY = 'startpage.egg.v1';

/** @typedef {{id: string, text: string, url: string, starred: boolean}} Link */
/** @typedef {{id: string, title: string, links: Link[]}} Category */
/** @typedef {{type: 'default'|'url'|'upload'|'builtin', url: string, name: string, id: string}} Hero */
/** @typedef {{tone: string, theme: string, mode: 'system'|'light'|'dark', searchEngine: string, showSeconds: boolean, showUrls: boolean, language: 'en'|'ru', hero: Hero}} Settings */
/** @typedef {{version: 3, settings: Settings, categories: Category[]}} StartPageState */

export function uid(prefix = 'id') {
  if (globalThis.crypto?.randomUUID) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 9)}`;
}

/** Accepts bare domains, rejects javascript:/data: and other unsafe schemes. */
export function safeUrl(input) {
  const value = String(input ?? '').trim();
  if (!value || value === '#') return '';
  const scheme = value.match(/^([a-z][a-z0-9+.-]*):/i);
  if (scheme) {
    const name = scheme[1].toLowerCase();
    if (name === 'http' || name === 'https' || name === 'mailto') return value;
    // `localhost:3000` and `example.com:8080` look like schemes but are hosts.
    if (
      /^(?:localhost|[\w-]+(?:\.[\w-]+)+|\d{1,3}(?:\.\d{1,3}){3}):\d+(?:[/?#].*)?$/i.test(
        value,
      )
    ) {
      return `https://${value}`;
    }
    return '';
  }
  return `https://${value.replace(/^\/+/, '')}`;
}

function normalizeLink(raw) {
  const text = String(raw?.text ?? '').trim();
  const url = safeUrl(raw?.url);
  return {
    id: typeof raw?.id === 'string' && raw.id ? raw.id : uid('link'),
    text,
    url,
    starred: Boolean(raw?.starred),
  };
}

function normalizeCategory(raw) {
  return {
    id: typeof raw?.id === 'string' && raw.id ? raw.id : uid('cat'),
    title: String(raw?.title ?? 'Untitled').trim() || 'Untitled',
    links: Array.isArray(raw?.links)
      ? raw.links.map(normalizeLink).filter((link) => link.url)
      : [],
  };
}

/** Keeps the artwork setting in a shape the renderer understands. */
function normalizeHero(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const name =
    typeof source.name === 'string' ? source.name.trim().slice(0, 120) : '';
  if (source.type === 'url') {
    const url = safeUrl(source.url);
    return url
      ? {type: 'url', url, name, id: ''}
      : {type: 'default', url: '', name: '', id: ''};
  }
  if (source.type === 'upload') {
    return {type: 'upload', url: '', name, id: ''};
  }
  if (source.type === 'builtin' && findWallpaper(source.id)) {
    return {type: 'builtin', url: '', name, id: source.id};
  }
  return {type: 'default', url: '', name: '', id: ''};
}

function normalizeMode(value, fallback = 'system') {
  return value === 'light' || value === 'dark' || value === 'system'
    ? value
    : fallback;
}

/** @returns {StartPageState} */
export function normalize(raw) {
  const source =
    raw?.settings && typeof raw.settings === 'object' ? raw.settings : {};
  const settings = {...DEFAULT_SETTINGS, ...source};

  settings.tone = TONE_IDS.includes(settings.tone) ? settings.tone : 'amber';
  settings.theme =
    typeof settings.theme === 'string' &&
    THEMES.some((theme) => theme.id === settings.theme)
      ? settings.theme
      : '';
  settings.mode = normalizeMode(settings.mode);
  if (!Object.hasOwn(SEARCH_ENGINES, settings.searchEngine)) {
    settings.searchEngine = DEFAULT_SETTINGS.searchEngine;
  }
  settings.language = normalizeLanguage(settings.language);
  settings.showSeconds = Boolean(settings.showSeconds);
  settings.showUrls = Boolean(settings.showUrls);
  settings.hero = normalizeHero(settings.hero);

  const categories = Array.isArray(raw?.categories)
    ? raw.categories.map(normalizeCategory)
    : [];

  return {version: 3, settings, categories};
}

/** The v2 settings were chosen from a theme catalogue, not from tones. */
function migrateV2(raw) {
  const source =
    raw?.settings && typeof raw.settings === 'object' ? raw.settings : {};
  const legacyTheme = source.theme;
  const hasNamedTheme = THEMES.some((theme) => theme.id === legacyTheme);

  let mode = normalizeMode(source.colorMode, '');
  if (legacyTheme === 'light' || legacyTheme === 'dark') mode = legacyTheme;
  else if (legacyTheme === 'system') mode = 'system';
  else if (hasNamedTheme) mode = resolveTheme(legacyTheme).mode;

  return normalize({
    ...raw,
    settings: {
      ...source,
      tone: 'amber',
      theme: hasNamedTheme ? legacyTheme : '',
      mode: mode || 'system',
      language: source.language ?? 'en',
      showUrls: source.showUrls ?? false,
    },
  });
}

function read(key) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

function defaultsState() {
  return normalize({
    settings: DEFAULT_SETTINGS,
    categories: createDefaultCategories(),
  });
}

/** @returns {StartPageState} */
export function loadState() {
  const stored = read(STORAGE_KEY);
  if (stored) return normalize(stored);

  const v2 = read(LEGACY_V2_KEY);
  if (v2) {
    const migrated = migrateV2(v2);
    saveState(migrated);
    return migrated;
  }

  // The original array-shaped bookmarksData store.
  const legacy = read(LEGACY_KEY);
  if (Array.isArray(legacy)) {
    const migrated = normalize({categories: legacy});
    saveState(migrated);
    return migrated;
  }

  if (legacy && Array.isArray(legacy.categories)) {
    const migrated = normalize(legacy);
    saveState(migrated);
    return migrated;
  }

  return defaultsState();
}

/** @param {StartPageState} state */
export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    console.warn('[store] Unable to persist state', error);
    return false;
  }
}

export function freshState() {
  return defaultsState();
}

/** @param {string} text */
export function parseImport(text) {
  let raw;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('invalid-json');
  }
  if (Array.isArray(raw)) raw = {categories: raw};
  if (!raw || !Array.isArray(raw.categories)) {
    throw new Error('no-categories');
  }
  const state =
    raw.version === 2 || raw.version === 1 ? migrateV2(raw) : normalize(raw);
  if (state.categories.length === 0) {
    throw new Error('empty');
  }
  return state;
}

export function exportState(state) {
  // Uploaded artwork lives in IndexedDB, so it cannot travel in the JSON.
  const {hero, ...settings} = state.settings;
  const portableHero = hero.type === 'upload' ? {type: 'default'} : hero;
  return JSON.stringify(
    {
      version: 3,
      exportedAt: new Date().toISOString(),
      settings: {...settings, hero: portableHero},
      categories: state.categories,
    },
    null,
    2,
  );
}
