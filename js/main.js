import {applyAppearance, resolvedMode} from './appearance.js';
import {artworkSrc} from './artwork.js';
import {createFilters, renderBookmarks} from './bookmarks.js';
import {findWallpaper} from './defaults.js';
import {History, WEEKS} from './history.js';
import {
  applyI18n,
  linksCount,
  localeOf,
  longDate,
  monthShort,
  opensCount,
  relativeTime,
  shortDate,
  starredCount,
  t,
  weeksCount,
} from './i18n.js';
import {icon, hydrateIcons} from './icons.js';
import {isProbablyUrl, createSearch} from './search.js';
import {createConfirm, createSettings, createSnackbar} from './settings.js';
import {installShapes} from './shapes.js';
import {loadState, saveState, uid, safeUrl} from './store.js';

const state = loadState();
let view = state;
const history = new History();

const root = document.documentElement;
const listElement = document.getElementById('bookmarks');
const filtersElement = document.getElementById('bookmark-filters');
const showUrlsButton = document.getElementById('show-urls');
const waveElement = document.getElementById('wave');
const meterNote = document.getElementById('meter-note');
const heatElement = document.getElementById('heatmap');
const heatNote = document.getElementById('heat-note');
const heatLegend = document.getElementById('heat-legend');
const heatDetail = document.getElementById('heat-detail');
const heatDetailDate = document.getElementById('heat-detail-date');
const heatDetailCount = document.getElementById('heat-detail-count');
const heatDetailList = document.getElementById('heat-detail-list');
const recentList = document.getElementById('recent-list');
const shelf = document.querySelector('.px-shelf');
const shelfTitle = document.getElementById('shelf-title');
const shelfRail = document.getElementById('shelf-rail');
const jumpGroup = document.getElementById('jump-group');
const artworkFrame = document.getElementById('artwork-frame');
const artworkImage = document.getElementById('artwork-image');
const artworkCaptionElement = document.getElementById('artwork-caption');
const artworkEdit = document.getElementById('artwork-edit');
const artworkChange = document.getElementById('artwork-change');
const addButton = document.getElementById('add-link');
const quickSheet = document.getElementById('quick-add-sheet');
const quickForm = document.getElementById('quick-add-form');
const quickUrl = document.getElementById('quick-url');
const quickName = document.getElementById('quick-name');
const quickCats = document.getElementById('quick-cats');
const clockTime = document.getElementById('clock-time');
const dateDay = document.getElementById('date-day');
const dateMonth = document.getElementById('date-month');
const headerGreeting = document.getElementById('header-greeting');
const headlineNote = document.getElementById('headline-note');
const themeToggle = document.getElementById('theme-toggle');
const settingsButton = document.getElementById('settings-button');
const settingsPanel = document.getElementById('settings-panel');
const settingsNav = document.getElementById('settings-nav');
const settingsMain = document.getElementById('settings-main');
const settingsSave = document.getElementById('settings-save');
const settingsBack = document.getElementById('settings-back');
const modal = document.getElementById('modal');
const snackbarElement = document.getElementById('snackbar');

const JUMP_TARGETS = {
  chatgpt: {url: 'https://chatgpt.com/', label: 'ChatGPT'},
  claude: {url: 'https://claude.ai/new', label: 'Claude'},
  gemini: {url: 'https://gemini.google.com/app', label: 'Gemini'},
};

let filter = 'all';
let quickCategory = state.categories[0]?.id ?? '';
let pickedDay = null;
let lastHeaderKey = '';
let artToken = 0;

const snackbar = createSnackbar(snackbarElement);
const confirm = createConfirm({
  modal,
  titleElement: document.getElementById('modal-title'),
  messageElement: document.getElementById('modal-message'),
  confirmElement: document.getElementById('modal-confirm'),
  confirmLabelElement: document.getElementById('modal-confirm-label'),
  cancelButton: document.getElementById('modal-cancel'),
  confirmButton: document.getElementById('modal-confirm'),
});

function prefersLight() {
  return window.matchMedia('(prefers-color-scheme: light)').matches;
}

function lang() {
  return view.settings.language;
}

function tr(key, vars) {
  return t(lang(), key, vars);
}

function allLinks(source = view) {
  return source.categories.flatMap((category) => category.links);
}

function starredLinks(source = view) {
  return allLinks(source).filter((link) => link.starred);
}

function findCategory(id, source = view) {
  return source.categories.find((category) => category.id === id);
}

function findLink(categoryId, linkId, source = view) {
  return findCategory(categoryId, source)?.links.find((link) => link.id === linkId);
}

function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

function titleOf(value, fallback = '') {
  const text = String(value ?? '').trim();
  return text || fallback;
}

/* ── Opening links ─────────────────────────────────────── */

function hostWindow(url) {
  if (!url) return;
  window.open(url, '_blank', 'noopener,noreferrer');
}

function recordOpen(url, title) {
  if (!url) return;
  history.record({url, text: title});
  renderHeat();
  renderRecent();
  renderShelf();
}

function launch(url, title) {
  recordOpen(url, title);
  hostWindow(url);
}

/* ── Header, clock, date ───────────────────────────────── */

function greetingKey(date = new Date()) {
  const hour = date.getHours();
  if (hour < 5) return 'greeting.late';
  if (hour < 12) return 'greeting.morning';
  if (hour < 18) return 'greeting.afternoon';
  return 'greeting.evening';
}

function formatClock(date = new Date()) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  if (!view.settings.showSeconds) return `${hours}:${minutes}`;
  return `${hours}:${minutes}:${String(date.getSeconds()).padStart(2, '0')}`;
}

function renderHeader(date = new Date()) {
  const language = lang();
  dateDay.textContent = String(date.getDate());
  dateMonth.textContent = monthShort(language, date);
  headerGreeting.textContent = tr(greetingKey(date));
  const total = allLinks().length;
  const starred = starredLinks().length;
  headlineNote.textContent = `${linksCount(language, total)} · ${starredCount(language, starred)}`;
}

function updateClock() {
  const now = new Date();
  const text = formatClock(now);
  clockTime.textContent = text;
  document.title = `${text} · ~/startpage`;
  const key = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}-${now.getHours()}`;
  if (key !== lastHeaderKey) {
    lastHeaderKey = key;
    renderHeader(now);
  }
}

/* ── Bookmarks ─────────────────────────────────────────── */

const filters = createFilters(filtersElement, {
  onSelect(mode) {
    if (filter === mode) return;
    filter = mode;
    renderFilters();
    renderList();
  },
});

function ensureFilter() {
  if (filter === 'all' || filter === 'starred') return;
  if (!findCategory(filter)) filter = 'all';
}

function renderFilters() {
  filters.render(view, filter);
}

function renderList() {
  const top = listElement.scrollTop;
  renderBookmarks(listElement, view, filter, {
    showUrls: view.settings.showUrls,
    onToggleStar(categoryId, linkId) {
      const link = findLink(categoryId, linkId, state);
      if (!link) return;
      link.starred = !link.starred;
      saveState(state);
      view = state;
      renderFilters();
      renderList();
      renderHeader();
      renderMeter();
      renderShelf();
    },
  });
  listElement.scrollTop = top;
  updateListMask();
}

function updateListMask() {
  const atEnd =
    listElement.scrollTop + listElement.clientHeight >=
    listElement.scrollHeight - 4;
  listElement.classList.toggle('px-at-end', atEnd);
}

listElement.addEventListener('scroll', updateListMask, {passive: true});

/* ── Starred wave ──────────────────────────────────────── */

const SVG_NS = 'http://www.w3.org/2000/svg';
const meterElement = waveElement.closest('.px-meter');
const meterSvg = document.createElementNS(SVG_NS, 'svg');
meterSvg.setAttribute('height', '36');
meterSvg.setAttribute('width', '100%');
meterSvg.setAttribute('aria-hidden', 'true');
meterSvg.setAttribute('focusable', 'false');
const meterActive = document.createElementNS(SVG_NS, 'path');
meterActive.setAttribute('class', 'px-wave-active');
const meterTrack = document.createElementNS(SVG_NS, 'line');
meterTrack.setAttribute('class', 'px-wave-track');
const meterStop = document.createElementNS(SVG_NS, 'circle');
meterStop.setAttribute('class', 'px-wave-stop');
meterStop.setAttribute('r', '4');
meterSvg.append(meterActive, meterTrack, meterStop);
waveElement.append(meterSvg);

let meterRatio = 0;
let meterDisplay = 0;
let meterPhase = 0;
let meterFlat = 0;
let meterWidth = 600;
let meterFrame = 0;
let meterVisible = true;
const calmQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
let meterCalm = calmQuery.matches;

function measureMeter() {
  meterWidth = Math.max(140, waveElement.clientWidth || 600);
  meterSvg.setAttribute('viewBox', `0 0 ${meterWidth} 36`);
  drawMeter();
}

function drawMeter() {
  const mid = 18;
  const end = Math.max(0, meterWidth * meterDisplay - 5);
  const amplitude = 7 * Math.min(1, end / 46) * (1 - meterFlat);
  let d = '';
  if (end > 2) {
    d = `M 5 ${mid}`;
    for (let x = 5; x <= end; x += 2) {
      d += ` L ${x.toFixed(1)} ${(
        mid +
        amplitude * Math.sin(x / 8.5 + meterPhase)
      ).toFixed(2)}`;
    }
  }
  meterActive.setAttribute('d', d);
  meterActive.style.opacity = end > 2 ? '1' : '0';

  const from = Math.min(meterWidth - 5, end + 14);
  meterTrack.setAttribute('x1', from);
  meterTrack.setAttribute('x2', meterWidth - 5);
  meterTrack.setAttribute('y1', mid);
  meterTrack.setAttribute('y2', mid);
  meterTrack.style.opacity = from < meterWidth - 8 ? '1' : '0';

  meterStop.setAttribute('cx', meterWidth - 5);
  meterStop.setAttribute('cy', mid);
  meterStop.style.opacity = meterDisplay > 0 ? '1' : '0.35';
}

function meterTick() {
  meterFrame = 0;
  if (!meterVisible) return;
  if (!meterCalm) meterPhase -= 0.055;
  meterDisplay += (meterRatio - meterDisplay) * (meterCalm ? 1 : 0.11);
  meterFlat +=
    ((meterRatio >= 1 ? 1 : 0) - meterFlat) * (meterCalm ? 1 : 0.06);
  drawMeter();
  if (!meterCalm || Math.abs(meterRatio - meterDisplay) > 0.001) {
    meterFrame = window.requestAnimationFrame(meterTick);
  }
}

function wakeMeter() {
  if (meterFrame === 0 && meterVisible) {
    meterFrame = window.requestAnimationFrame(meterTick);
  }
}

if ('ResizeObserver' in window) {
  new ResizeObserver(measureMeter).observe(waveElement);
}
if ('IntersectionObserver' in window) {
  new IntersectionObserver((entries) => {
    meterVisible = entries.some((entry) => entry.isIntersecting);
    wakeMeter();
  }).observe(waveElement);
}
calmQuery.addEventListener('change', (event) => {
  meterCalm = event.matches;
  wakeMeter();
});

function renderMeter() {
  const total = allLinks().length;
  const starred = starredLinks().length;
  meterRatio = total > 0 ? starred / total : 0;
  meterElement?.setAttribute(
    'aria-valuenow',
    String(Math.round(meterRatio * 100)),
  );

  meterNote.textContent =
    total === 0 || starred === 0
      ? tr('meter.none')
      : starred === total
        ? tr('meter.all', {n: starred})
        : tr('meter.some', {n: starred, total});

  wakeMeter();
}

/* ── Activity heatmap ──────────────────────────────────── */

function renderHeat() {
  const heat = history.heatmap(WEEKS);
  heatElement.replaceChildren();

  heat.cells.forEach((cell, index) => {
    if (cell.future) {
      const voidCell = document.createElement('span');
      voidCell.className = 'px-cell px-void';
      heatElement.append(voidCell);
      return;
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'px-cell';
    button.dataset.day = cell.key;
    if (cell.level > 0) button.classList.add(`px-l${cell.level}`);
    if (cell.stamp === heat.today) button.classList.add('px-now');
    button.style.setProperty('--px-cell-delay', `${Math.min(index * 2, 180)}ms`);
    const date = shortDate(lang(), cell.stamp);
    const label = cell.count
      ? tr('activity.dayTitle', {
          date,
          opens: opensCount(lang(), cell.count),
        })
      : `${date} · ${tr('activity.quiet')}`;
    button.setAttribute('aria-label', label);
    button.title = label;
    button.addEventListener('click', () => showHeatDetail(cell, button));
    heatElement.append(button);
  });

  heatNote.textContent =
    heat.total === 0
      ? tr('activity.summaryZero', {weeks: weeksCount(lang(), WEEKS)})
      : tr('activity.summary', {
          opens: opensCount(lang(), heat.total),
          weeks: weeksCount(lang(), WEEKS),
        });

  heatLegend.replaceChildren();
  heatLegend.append(
    Object.assign(document.createElement('span'), {
      textContent: tr('activity.less'),
    }),
  );
  const legendCells = document.createElement('span');
  legendCells.className = 'px-heat-legend-cells';
  for (let level = 0; level <= 4; level += 1) {
    const cell = document.createElement('span');
    cell.className = `px-cell${level > 0 ? ` px-l${level}` : ''}`;
    legendCells.append(cell);
  }
  heatLegend.append(
    legendCells,
    Object.assign(document.createElement('span'), {
      textContent: tr('activity.more'),
    }),
  );

  if (pickedDay) {
    const cell = heat.cells.find((entry) => entry.key === pickedDay);
    const button = heatElement.querySelector(`[data-day="${pickedDay}"]`);
    if (cell && button) {
      showHeatDetail(cell, button, {keepPicked: true});
    } else {
      pickedDay = null;
      heatDetail.classList.remove('open');
    }
  }
}

function timeOf(stamp) {
  return new Intl.DateTimeFormat(localeOf(lang()), {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(stamp));
}

function showHeatDetail(cell, button, {keepPicked = false} = {}) {
  pickedDay = cell.key;
  heatDetail.classList.add('open');
  heatDetailDate.textContent = longDate(lang(), cell.stamp);
  heatDetailCount.textContent = cell.count
    ? opensCount(lang(), cell.count)
    : tr('activity.quiet');

  const entries = history
    .forDay(cell.key)
    .slice()
    .sort((a, b) => b.ts - a.ts);

  heatDetailList.replaceChildren();
  if (entries.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'px-recent-empty';
    empty.textContent = tr('activity.empty');
    heatDetailList.append(empty);
  } else {
    for (const entry of entries) {
      const row = document.createElement('a');
      row.className = 'px-detail-row';
      row.href = entry.url;
      row.target = '_blank';
      row.rel = 'noopener noreferrer';
      row.dataset.url = entry.url;
      row.dataset.title = entry.title;
      const name = document.createElement('span');
      name.className = 'px-detail-name';
      name.textContent = titleOf(entry.title, hostOf(entry.url));
      const time = document.createElement('span');
      time.className = 'px-detail-time';
      time.textContent = timeOf(entry.ts);
      row.append(name, time);
      heatDetailList.append(row);
    }
  }

  if (!keepPicked) {
    for (const node of heatElement.querySelectorAll('.px-picked')) {
      node.classList.remove('px-picked');
    }
    button.classList.add('px-picked');
  } else {
    button.classList.add('px-picked');
  }
}

/* ── Recent + shelf ────────────────────────────────────── */

function renderRecent() {
  const language = lang();
  recentList.replaceChildren();
  const rows = history.recent(8);
  if (rows.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'px-recent-empty';
    empty.textContent = t(language, 'recent.empty');
    recentList.append(empty);
    return;
  }
  for (const entry of rows) {
    const row = document.createElement('a');
    row.className = 'px-recent-row';
    row.href = entry.url;
    row.target = '_blank';
    row.rel = 'noopener noreferrer';
    row.dataset.url = entry.url;
    row.dataset.title = entry.title;
    const title = document.createElement('span');
    title.className = 'px-recent-title';
    title.textContent = titleOf(entry.title, hostOf(entry.url));
    const time = document.createElement('span');
    time.className = 'px-recent-time';
    time.textContent = relativeTime(language, entry.ts);
    row.append(title, time);
    recentList.append(row);
  }
}

function renderShelf() {
  const language = lang();
  const starred = starredLinks();
  const visited = starred.length === 0 ? history.mostVisited(6) : [];
  const useStarred = starred.length > 0;
  const items = useStarred ? starred.slice(0, 8) : visited;

  shelfTitle.textContent = t(language, useStarred ? 'shelf.starred' : 'shelf.visited');
  shelfRail.replaceChildren();

  if (items.length === 0) {
    shelf.hidden = true;
    return;
  }
  shelf.hidden = false;

  for (const item of items) {
    const link = useStarred ? item : null;
    const url = useStarred ? link.url : item.url;
    const title = useStarred
      ? titleOf(link.text, hostOf(link.url))
      : titleOf(item.title, hostOf(item.url));

    const tile = document.createElement('a');
    tile.className = 'px-tile';
    tile.href = url;
    tile.target = '_blank';
    tile.rel = 'noopener noreferrer';
    tile.dataset.url = url;
    tile.dataset.title = title;

    const wash = document.createElement('span');
    wash.className = 'px-tile-wash';

    const badge = document.createElement('span');
    badge.className = 'px-shape-icon px-badge-icon';
    badge.innerHTML = icon(useStarred ? 'bookmark' : 'link', {size: 20});

    const meta = document.createElement('span');
    meta.className = 'px-tile-meta';
    const name = document.createElement('span');
    name.className = 'px-tile-title';
    name.textContent = title;
    const note = document.createElement('span');
    note.className = 'px-tile-note';
    if (useStarred) {
      const owner = view.categories.find((category) =>
        category.links.includes(link),
      );
      note.textContent = owner?.title ?? '';
    } else {
      note.textContent = opensCount(language, item.count);
    }
    meta.append(name, note);

    const arrow = document.createElement('span');
    arrow.className = 'px-tile-arrow px-icon';
    arrow.innerHTML = icon('arrow-up-right', {size: 18});

    tile.append(wash, badge, meta, arrow);
    shelfRail.append(tile);
  }
}

/* ── Artwork ───────────────────────────────────────────── */

function artworkCaption() {
  const hero = view.settings.hero;
  if (hero.type === 'builtin') {
    return findWallpaper(hero.id)?.name ?? hero.id;
  }
  if (hero.type === 'url') return hero.name || hero.url;
  if (hero.type === 'upload') return hero.name || 'image';
  return tr('settings.artwork.isDefault');
}

async function renderArtwork() {
  const token = ++artToken;
  const src = await artworkSrc(view.settings.hero);
  if (token !== artToken) return;
  artworkImage.src = src;
  const caption = artworkCaption();
  artworkImage.alt = caption;
  artworkCaptionElement.textContent = caption;
}

artworkImage.addEventListener('error', () => {
  if (!/cat\.gif($|\?)/.test(artworkImage.src)) {
    artworkImage.src = 'cat.gif';
  }
});

/* ── Quick add ─────────────────────────────────────────── */

function ensureQuickCategory() {
  if (!findCategory(quickCategory, state)) {
    quickCategory = state.categories[0]?.id ?? '';
  }
}

function renderQuickCats() {
  quickCats.replaceChildren();
  ensureQuickCategory();
  for (const category of view.categories) {
    const selected = category.id === quickCategory;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `px-chip px-chip-sm${selected ? ' selected' : ''}`;
    button.dataset.category = category.id;
    button.setAttribute('role', 'radio');
    button.setAttribute('aria-checked', String(selected));
    if (selected) {
      const check = document.createElement('span');
      check.className = 'px-chip-check px-icon';
      check.innerHTML = icon('check', {size: 16});
      button.append(check);
    }
    const label = document.createElement('span');
    label.className = 'px-chip-label';
    label.textContent = category.title;
    button.append(label);
    button.addEventListener('click', () => {
      quickCategory = category.id;
      renderQuickCats();
    });
    quickCats.append(button);
  }
}

function isQuickOpen() {
  return quickSheet.classList.contains('open');
}

function toggleQuickAdd(force) {
  const open = typeof force === 'boolean' ? force : !isQuickOpen();
  quickSheet.classList.toggle('open', open);
  addButton.classList.toggle('active', open);
  addButton.setAttribute('aria-expanded', String(open));
  if (open) {
    ensureQuickCategory();
    renderQuickCats();
    requestAnimationFrame(() => quickUrl.focus());
  } else {
    quickForm.reset();
  }
}

function submitQuickAdd(event) {
  event.preventDefault();
  const language = lang();
  const raw = quickUrl.value.trim();
  const url = safeUrl(raw);
  if (!raw || !url || !isProbablyUrl(raw) || !/^https?:/i.test(url)) {
    snackbar.show(tr('quick.invalid'));
    quickUrl.focus();
    return;
  }

  let category = findCategory(quickCategory, state) ?? state.categories[0];
  if (!category) {
    category = {id: uid('cat'), title: tr('settings.links.newCategory'), links: []};
    state.categories.push(category);
  }
  if (category.links.some((link) => link.url === url)) {
    snackbar.show(tr('quick.duplicate'));
    quickName.focus();
    return;
  }

  const name = quickName.value.trim() || hostOf(url);
  category.links.push({id: uid('link'), text: name, url, starred: false});
  quickCategory = category.id;
  view = state;
  saveState(state);
  renderFilters();
  renderList();
  renderHeader();
  renderMeter();
  renderRecent();
  renderShelf();
  renderQuickCats();
  toggleQuickAdd(false);
  snackbar.show(tr('quick.added'));
  requestAnimationFrame(() => addButton.focus());
}

/* ── Settings ──────────────────────────────────────────── */

function previewSettings(settings) {
  const languageChanged = settings.language !== view.settings.language;
  view = {...state, settings: {...settings}};
  applyAppearance(settings, prefersLight());
  renderThemeToggle();
  if (languageChanged) {
    applyI18n(settings.language);
    renderAll();
  }
}

function renderThemeToggle() {
  const mode = resolvedMode(view.settings, prefersLight());
  themeToggle.innerHTML = icon(mode === 'dark' ? 'sun' : 'moon', {size: 22});
}

const settings = createSettings({
  panel: settingsPanel,
  nav: settingsNav,
  main: settingsMain,
  saveButton: settingsSave,
  backButton: settingsBack,
  getState: () => state,
  onPreview: previewSettings,
  onSave: async (next) => {
    state.settings = next.settings;
    state.categories = next.categories;
    view = state;
    const ok = saveState(state);
    renderAll();
    return ok;
  },
  onClose(saved) {
    settingsButton.classList.remove('active');
    if (!saved) {
      view = state;
      renderAll();
    }
  },
  confirm,
  toast: (message, options) => snackbar.show(message, options),
  history,
  onHistoryCleared() {
    renderHeat();
    renderRecent();
    renderShelf();
  },
});

function closeQuickAdd() {
  if (isQuickOpen()) toggleQuickAdd(false);
}

function openSettings(tab = 'links') {
  closeQuickAdd();
  settingsButton.classList.add('active');
  settings.open(tab);
}

/* ── Show URLs ─────────────────────────────────────────── */

function syncUrlSwitch() {
  showUrlsButton.classList.toggle('on', view.settings.showUrls);
  showUrlsButton.setAttribute('aria-checked', String(view.settings.showUrls));
}

showUrlsButton.addEventListener('click', () => {
  state.settings.showUrls = !state.settings.showUrls;
  view = state;
  saveState(state);
  syncUrlSwitch();
  renderList();
});

/* ── Wire static controls ──────────────────────────────── */

addButton.addEventListener('click', () => toggleQuickAdd());
document.getElementById('agenda-add').addEventListener('click', () => toggleQuickAdd(true));
document.getElementById('agenda-settings').addEventListener('click', () => openSettings('links'));
settingsButton.addEventListener('click', () => openSettings('links'));
document.getElementById('artwork-change').addEventListener('click', () => openSettings('appearance'));
artworkEdit.addEventListener('click', (event) => {
  event.stopPropagation();
  openSettings('appearance');
});
artworkFrame.addEventListener('click', () => openSettings('appearance'));
artworkFrame.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  openSettings('appearance');
});

quickForm.addEventListener('submit', submitQuickAdd);

themeToggle.addEventListener('click', () => {
  const mode = resolvedMode(state.settings, prefersLight());
  state.settings.mode = mode === 'dark' ? 'light' : 'dark';
  view = state;
  saveState(state);
  applyAppearance(state.settings, prefersLight());
  renderThemeToggle();
});

jumpGroup.addEventListener('click', (event) => {
  const button = event.target.closest('[data-jump]');
  if (!button) return;
  const key = button.dataset.jump;
  if (key === 'search') {
    focusSearch();
    return;
  }
  const target = JUMP_TARGETS[key];
  if (!target) return;
  launch(target.url, target.label);
});

listElement.addEventListener('click', (event) => {
  const anchor = event.target.closest('a.px-link-main');
  if (!anchor) return;
  const row = anchor.closest('.px-link');
  const categoryId = anchor.dataset.category || row?.dataset.category;
  const link = findLink(categoryId, anchor.dataset.linkId, state);
  if (link) recordOpen(link.url, link.text || link.url);
});

recentList.addEventListener('click', (event) => {
  const row = event.target.closest('.px-recent-row');
  if (row) recordOpen(row.dataset.url, row.dataset.title);
});

shelfRail.addEventListener('click', (event) => {
  const tile = event.target.closest('.px-tile');
  if (tile) recordOpen(tile.dataset.url, tile.dataset.title);
});

heatDetailList.addEventListener('click', (event) => {
  const row = event.target.closest('.px-detail-row');
  if (row) recordOpen(row.dataset.url, row.dataset.title);
});

/* ── Search ────────────────────────────────────────────── */

const search = createSearch({
  form: document.getElementById('search-form'),
  input: document.getElementById('search-input'),
  panel: document.getElementById('search-panel'),
  getState: () => state,
  openUrl: (url) => hostWindow(url),
  onLinkOpen: (row) => recordOpen(row.url, row.label),
});

function focusSearch() {
  toggleQuickAdd(false);
  document.getElementById('search-form').scrollIntoView({block: 'center', behavior: 'smooth'});
  search.focus();
}

/* ── Global rendering ──────────────────────────────────── */

function renderAll() {
  ensureFilter();
  applyAppearance(view.settings, prefersLight());
  applyI18n(view.settings.language);
  renderHeader();
  updateClock();
  renderFilters();
  renderList();
  renderMeter();
  renderHeat();
  renderRecent();
  renderShelf();
  renderQuickCats();
  syncUrlSwitch();
  renderThemeToggle();
  renderArtwork();
}

/* ── Keyboard ──────────────────────────────────────────── */

function isTyping(target) {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (modal.classList.contains('open')) return;
    if (settings.isOpen()) {
      event.preventDefault();
      settings.close();
      return;
    }
    if (isQuickOpen()) {
      event.preventDefault();
      toggleQuickAdd(false);
      addButton.focus();
      return;
    }
    if (heatDetail.classList.contains('open')) {
      event.preventDefault();
      pickedDay = null;
      heatDetail.classList.remove('open');
      for (const node of heatElement.querySelectorAll('.px-picked')) {
        node.classList.remove('px-picked');
      }
      return;
    }
    search.close();
    return;
  }

  if (isTyping(event.target) || settings.isOpen()) return;

  const key = event.key.toLowerCase();
  if ((event.ctrlKey || event.metaKey) && key === 'k') {
    event.preventDefault();
    focusSearch();
    return;
  }
  if ((event.ctrlKey || event.metaKey) && event.key === ',') {
    event.preventDefault();
    openSettings('links');
    return;
  }
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.key === '/') {
    event.preventDefault();
    focusSearch();
  } else if (key === 't') {
    event.preventDefault();
    themeToggle.click();
  }
});

/* ── System changes ────────────────────────────────────── */

const media = window.matchMedia('(prefers-color-scheme: light)');
media.addEventListener('change', () => {
  if (view.settings.mode !== 'system' || settings.isOpen()) return;
  applyAppearance(view.settings, prefersLight());
  renderThemeToggle();
});

/* ── Boot ──────────────────────────────────────────────── */

installShapes(root);
hydrateIcons();
measureMeter();
renderAll();
updateClock();
window.setInterval(updateClock, 1000);

root.dataset.ready = 'true';
