import {TONE_IDS, findTone, paletteForTone} from './tone-core.js';
import {findTheme} from './themes.js';

export function resolvedMode(settings, prefersLight = false) {
  if (settings.mode === 'light' || settings.mode === 'dark') return settings.mode;
  return prefersLight ? 'light' : 'dark';
}

/** Chooses the active ready theme, if any. Tone mode returns null. */
export function activeTheme(settings) {
  return settings.theme ? findTheme(settings.theme) : null;
}

export function activeTone(settings) {
  return TONE_IDS.includes(settings.tone) ? settings.tone : 'amber';
}

export function applyAppearance(settings, prefersLight = false) {
  const root = document.documentElement;
  const mode = resolvedMode(settings, prefersLight);
  const theme = activeTheme(settings);
  root.dataset.colorMode = mode;

  if (theme) {
    root.dataset.theme = theme.id;
    delete root.dataset.tone;
  } else {
    root.dataset.tone = activeTone(settings);
    delete root.dataset.theme;
  }

  root.style.colorScheme = mode;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    requestAnimationFrame(() => {
      const surface = getComputedStyle(root)
        .getPropertyValue('--px-surface')
        .trim();
      if (surface) meta.setAttribute('content', surface);
    });
  }
  return {mode, theme};
}

export function toggleMode(settings, prefersLight = false) {
  const mode = resolvedMode(settings, prefersLight);
  return mode === 'dark' ? 'light' : 'dark';
}

/** Three-part swatch for the settings tone picker (light preview). */
export function tonePreview(toneId, mode = 'light') {
  const roles = paletteForTone(toneId, mode);
  return {
    primary: roles.primary,
    secondary: roles['secondary-container'],
    tertiary: roles['tertiary-container'],
    meta: findTone(toneId),
  };
}
