import {icon} from './icons.js';
import {t} from './i18n.js';

const ALL = 'all';
const STARRED = 'starred';

function allLinks(state) {
  return state.categories.flatMap((category) => category.links);
}

function countStarred(state) {
  return allLinks(state).filter((link) => link.starred).length;
}

function initial(name) {
  const value = String(name ?? '').trim();
  return value ? value[0].toUpperCase() : '•';
}

function toneFor(value) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) % 4;
  }
  return hash + 1;
}

function makeChip({mode, label, count, selected, onSelect}) {
  const chip = document.createElement('button');
  chip.type = 'button';
  chip.className = `px-chip${selected ? ' selected' : ''}`;
  chip.dataset.mode = mode;
  chip.setAttribute('role', 'radio');
  chip.setAttribute('aria-checked', String(selected));

  if (selected) {
    const check = document.createElement('span');
    check.className = 'px-chip-check px-icon';
    check.innerHTML = icon('check', {size: 16});
    chip.append(check);
  }

  const text = document.createElement('span');
  text.className = 'px-chip-label';
  text.textContent = label;
  chip.append(text);

  if (count > 0) {
    const badge = document.createElement('span');
    badge.className = 'px-chip-count';
    badge.textContent = String(count);
    chip.append(badge);
  }

  chip.addEventListener('click', () => onSelect(mode));
  return chip;
}

/**
 * @param {HTMLElement} container
 * @param {{onSelect: (mode: string) => void}} options
 */
export function createFilters(container, {onSelect}) {
  return {
    render(state, filter) {
      const hadFocus = container.contains(document.activeElement);
      container.replaceChildren();
      container.setAttribute('role', 'radiogroup');
      container.setAttribute('aria-label', t(state.settings.language, 'filter.label'));

      container.append(
        makeChip({
          mode: ALL,
          label: t(state.settings.language, 'filter.all'),
          count: allLinks(state).length,
          selected: filter === ALL,
          onSelect,
        }),
        makeChip({
          mode: STARRED,
          label: t(state.settings.language, 'filter.starred'),
          count: countStarred(state),
          selected: filter === STARRED,
          onSelect,
        }),
      );

      for (const category of state.categories) {
        container.append(
          makeChip({
            mode: category.id,
            label: category.title,
            count: category.links.length,
            selected: filter === category.id,
            onSelect,
          }),
        );
      }

      if (hadFocus) {
        const picked = container.querySelector('.selected');
        if (picked) picked.focus();
      }
    },
  };
}

function visibleRows(state, filter) {
  if (filter === STARRED) {
    return state.categories.flatMap((category) =>
      category.links
        .filter((link) => link.starred)
        .map((link) => ({category, link})),
    );
  }
  const categories =
    filter === ALL
      ? state.categories
      : state.categories.filter((category) => category.id === filter);
  return categories.flatMap((category) =>
    category.links.map((link) => ({category, link})),
  );
}

function buildRow({category, link}, state, options) {
  const {showUrls, onToggleStar} = options;
  const lang = state.settings.language;
  const row = document.createElement('div');
  row.className = 'px-link';
  row.dataset.link = link.id;
  row.dataset.category = category.id;

  const anchor = document.createElement('a');
  anchor.className = 'px-link-main';
  anchor.href = link.url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  anchor.dataset.linkId = link.id;
  anchor.dataset.category = category.id;
  anchor.setAttribute(
    'aria-label',
    t(lang, 'bookmarks.open', {name: link.text || link.url}),
  );
  anchor.title = link.url;

  const badge = document.createElement('span');
  badge.className = `px-link-badge tone-${toneFor(link.url)}`;
  badge.textContent = initial(link.text || link.url);
  badge.setAttribute('aria-hidden', 'true');

  const body = document.createElement('span');
  body.className = 'px-link-text';

  const title = document.createElement('span');
  title.className = 'px-link-title';
  title.textContent = link.text || link.url;

  const meta = document.createElement('span');
  meta.className = 'px-link-meta';
  const categoryLabel = document.createElement('span');
  categoryLabel.className = 'px-link-cat';
  categoryLabel.textContent = category.title;
  meta.append(categoryLabel);

  body.append(title);
  if (showUrls) {
    const url = document.createElement('span');
    url.className = 'px-link-url';
    url.textContent = link.url.replace(/^https?:\/\//, '').replace(/\/$/, '');
    body.append(url);
  }
  body.append(meta);

  const external = document.createElement('span');
  external.className = 'px-link-external px-icon';
  external.innerHTML = icon('arrow-up-right', {size: 16});

  anchor.append(badge, body, external);

  const star = document.createElement('button');
  star.type = 'button';
  star.className = `px-link-star px-icon${link.starred ? ' is-starred' : ''}`;
  star.dataset.star = link.id;
  star.setAttribute('aria-pressed', String(link.starred));
  star.setAttribute(
    'aria-label',
    t(lang, link.starred ? 'bookmarks.unstar' : 'bookmarks.star', {
      name: link.text || link.url,
    }),
  );
  star.innerHTML = icon(link.starred ? 'star-filled' : 'star', {size: 19});
  star.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    onToggleStar?.(category.id, link.id);
    requestAnimationFrame(() => {
      const next = document.querySelector(
        `.px-link-star[data-star="${CSS.escape(link.id)}"]`,
      );
      next?.focus();
    });
  });

  row.append(anchor, star);
  return row;
}

/**
 * A flat, scrollable list. Category context is carried by a small pill on each
 * row, so filtering never rearranges the mental map of the page.
 */
export function renderBookmarks(container, state, filter, options) {
  container.replaceChildren();
  const rows = visibleRows(state, filter);
  const lang = state.settings.language;

  if (rows.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'px-empty';
    const glyph = document.createElement('div');
    glyph.className = 'px-shape-icon px-empty-icon';
    glyph.innerHTML = icon('coffee', {size: 30});
    const text = document.createElement('div');
    text.className = 'px-empty-text';
    text.textContent =
      filter === STARRED
        ? t(lang, 'filter.emptyStarred')
        : filter === ALL
          ? t(lang, 'filter.empty')
          : t(lang, 'filter.emptyCategory');
    empty.append(glyph, text);
    container.append(empty);
    return;
  }

  rows.forEach((entry, index) => {
    const row = buildRow(entry, state, options);
    row.style.setProperty(
      '--px-stagger',
      `${Math.min(index, 10) * 22}ms`,
    );
    container.append(row);
  });
}
