/**
 * Phosphor-style stroke icons. They are inline SVG so the page stays offline
 * and every glyph inherits currentColor. Icons are 24×24 with a 1.8 stroke.
 */

const ICONS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4.2-4.2"/>',
  settings:
    '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  star: '<path d="M12 3.6l2.6 5.3 5.8.85-4.2 4.1 1 5.75L12 16.9l-5.2 2.7 1-5.75-4.2-4.1 5.8-.85z"/>',
  'star-filled':
    '<path fill="currentColor" stroke="none" d="M12 3.6l2.6 5.3 5.8.85-4.2 4.1 1 5.75L12 16.9l-5.2 2.7 1-5.75-4.2-4.1 5.8-.85z"/>',
  'arrow-up-right': '<path d="M7 17L17 7M9 7h8v8"/>',
  'arrow-up': '<path d="M12 19V5M6 11l6-6 6 6"/>',
  'arrow-down': '<path d="M12 5v14M6 13l6 6 6-6"/>',
  image:
    '<rect x="3.5" y="4" width="17" height="16" rx="4"/><circle cx="9" cy="9.5" r="1.5"/><path d="M20.5 15.5l-4.7-4.7L6 20"/>',
  upload: '<path d="M12 16V4M7.5 8.5L12 4l4.5 4.5M5 20h14"/>',
  download: '<path d="M12 4v12M7.5 11.5L12 16l4.5-4.5M5 20h14"/>',
  link: '<path d="M10.2 13.8a4.2 4.2 0 0 0 5.9 0l2.7-2.7a4.2 4.2 0 0 0-5.9-5.9l-1.4 1.4"/><path d="M13.8 10.2a4.2 4.2 0 0 0-5.9 0l-2.7 2.7a4.2 4.2 0 0 0 5.9 5.9l1.4-1.4"/>',
  restart:
    '<path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v4h-4"/>',
  trash:
    '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l.8 12.5h9.4L17.5 7M10 11v5M14 11v5"/>',
  'chevron-left': '<path d="M14.5 5.5L8 12l6.5 6.5"/>',
  'chevron-right': '<path d="M9.5 5.5L16 12l-6.5 6.5"/>',
  'chevron-up': '<path d="M5.5 15L12 8.5l6.5 6.5"/>',
  'chevron-down': '<path d="M5.5 9L12 15.5 18.5 9"/>',
  sparkle:
    '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/>',
  asterisk:
    '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/>',
  'star-four':
    '<path d="M12 3.2c.55 4.8 3.45 7.7 8.3 8.3-4.85.6-7.75 3.5-8.3 8.3-.55-4.8-3.45-7.7-8.3-8.3 4.85-.6 7.75-3.5 8.3-8.3z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.2A8.3 8.3 0 0 1 9.8 4a8.5 8.5 0 1 0 10.2 10.2z"/>',
  monitor:
    '<rect x="3" y="4.5" width="18" height="12.5" rx="2.5"/><path d="M9 21h6M12 17v4"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.8 9h16.4M3.8 15h16.4"/><path d="M12 3.5c2.2 2.4 3.3 5.3 3.3 8.5S14.2 18.1 12 20.5C9.8 18.1 8.7 15.2 8.7 12S9.8 5.9 12 3.5z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.2l3.2 2"/>',
  folder:
    '<path d="M3.5 7.5A2.5 2.5 0 0 1 6 5h4l2 2h6a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 18 19H6a2.5 2.5 0 0 1-2.5-2.5z"/>',
  edit: '<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="M14.5 7.5l2 2"/>',
  history:
    '<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.6M4 4v4.6h4.6"/><path d="M12 8v4.2l3 1.8"/>',
  keyboard:
    '<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M6 13h.01M9.5 13h.01M13 13h.01M16.5 13h.01M8 16h8"/>',
  coffee:
    '<path d="M5 8h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"/><path d="M16 9h1.6a2.4 2.4 0 0 1 0 4.8H16M4 20h14"/>',
  palette:
    '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.4 0 1.9-.9 1.9-1.8 0-1.3-1.2-1.7-1.2-2.9 0-.9.8-1.6 1.8-1.6h1.9a4.2 4.2 0 0 0 4.1-4.2c0-3.6-3.8-6.5-8.5-6.5z"/><circle cx="8.2" cy="9" r="1"/><circle cx="12" cy="7" r="1"/><circle cx="15.8" cy="9" r="1"/><circle cx="7" cy="13.2" r="1"/>',
  database:
    '<ellipse cx="12" cy="5.5" rx="7.5" ry="3"/><path d="M4.5 5.5v13c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-13"/><path d="M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"/>',
  bookmark:
    '<path d="M6 4.5h12v15l-6-3.7-6 3.7z"/>',
  external: '<path d="M7 17L17 7M9 7h8v8"/>',
  sparkles:
    '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
  play: '<path d="M8 5.5l10 6.5-10 6.5z"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
  terminal:
    '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M7.5 9.5l3 2.5-3 2.5M13 15h3.5"/>',
  cat: '<path d="M5 10L4 4.5l4 2.2a9 9 0 0 1 8 0l4-2.2L19 10a7 7 0 0 1-14 0z"/><path d="M9.5 12h.01M14.5 12h.01M12 14.5v1"/>',
  github:
    '<path d="M9 19c-4.3 1.3-4.3-2.2-6-2.7M15 21v-3.4c0-1 .1-1.4-.5-2 2.3-.3 4.7-1.1 4.7-5.2a4 4 0 0 0-1.1-2.8 3.7 3.7 0 0 0-.1-2.8s-.9-.3-3 1.1a10.4 10.4 0 0 0-5.6 0C7.3 3.5 6.4 3.8 6.4 3.8a3.7 3.7 0 0 0-.1 2.8A4 4 0 0 0 5.2 10c0 4 2.4 4.9 4.7 5.2-.5.5-.6 1.3-.5 2V21"/>',
  bug: '<circle cx="12" cy="13" r="5"/><path d="M12 8V5M8.5 5l1.5 2M15.5 5L14 7M7 13H4M20 13h-3M8.5 10l-2-1.5M15.5 10l2-1.5M8.5 16l-2 1.5M15.5 16l2 1.5"/>',
};

/**
 * @param {string} name
 * @param {{size?: number, className?: string, strokeWidth?: number}} [options]
 */
export function icon(name, {size = 24, className = 'px-icon', strokeWidth = 1.8} = {}) {
  const body = ICONS[name];
  if (!body) {
    console.warn(`[icons] Unknown icon: ${name}`);
    return '';
  }
  return `<svg class="${className}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
}

/** Fills every [data-icon] placeholder in the subtree. */
export function hydrateIcons(root = document) {
  for (const node of root.querySelectorAll('[data-icon]')) {
    if (!node.firstElementChild) {
      node.innerHTML = icon(node.dataset.icon, {
        size: Number(node.dataset.iconSize) || 24,
      });
    }
  }
}

export {ICONS};
