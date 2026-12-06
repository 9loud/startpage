import {APP_VERSION, ISSUES_URL, REPO_URL, SEARCH_ENGINES, WALLPAPERS} from './defaults.js';
import {artworkSrc, resetUploadUrl} from './artwork.js';
import {icon} from './icons.js';
import {LANGUAGES, applyI18n, opensCount, t} from './i18n.js';
import {saveHeroImage} from './media.js';
import {TONE_IDS, findTone, swatchFor} from './tone-core.js';
import {THEMES} from './themes.js';
import {
  EGG_KEY,
  exportState,
  freshState,
  normalize,
  parseImport,
  safeUrl,
  uid,
} from './store.js';

const MAX_ARTWORK = 24 * 1024 * 1024;
const TABS = ['links', 'appearance', 'data', 'about'];
const TAB_ICONS = {
  links: 'link',
  appearance: 'palette',
  data: 'database',
  about: 'info',
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function clone(value) {
  if (typeof structuredClone === 'function') return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
}

function iconNode(name, size = 20) {
  const node = el('span', 'px-icon');
  node.innerHTML = icon(name, {size});
  return node;
}

function iconButton(name, label, onClick) {
  const button = el('button', 'px-icon-btn');
  button.type = 'button';
  button.innerHTML = icon(name, {size: 19});
  button.setAttribute('aria-label', label);
  button.title = label;
  if (onClick) button.addEventListener('click', onClick);
  return button;
}

function textButton(name, label, onClick, className = 'px-text-btn') {
  const button = el('button', className);
  button.type = 'button';
  button.append(iconNode(name, 18), el('span', '', label));
  if (onClick) button.addEventListener('click', onClick);
  return button;
}

function filledButton(label, onClick, danger = false) {
  const button = el('button', `px-filled${danger ? ' danger' : ''}`);
  button.type = 'button';
  button.append(el('span', 'px-filled-label', label));
  if (onClick) button.addEventListener('click', onClick);
  return button;
}

function field(input, iconName) {
  const wrap = el('label', 'px-field px-field-sm');
  if (iconName) wrap.append(iconNode(iconName, 18));
  wrap.append(input);
  return wrap;
}

function textInput(value, {label, placeholder, onInput, type = 'text'} = {}) {
  const input = el('input', 'px-input');
  input.type = type;
  input.value = value ?? '';
  input.autocomplete = 'off';
  input.spellcheck = false;
  if (label) input.setAttribute('aria-label', label);
  if (placeholder) input.placeholder = placeholder;
  if (onInput) input.addEventListener('input', () => onInput(input.value));
  return input;
}

function switchControl(label, on, onChange, {hideLabel = false} = {}) {
  const button = el('button', `px-switch${on ? ' on' : ''}`);
  button.type = 'button';
  button.setAttribute('role', 'switch');
  button.setAttribute('aria-checked', String(on));
  button.setAttribute('aria-label', label);
  const track = el('span', 'px-switch-track');
  const thumb = el('span', 'px-switch-thumb');
  const check = el('span', 'px-switch-check px-icon');
  check.innerHTML = icon('check', {size: 14});
  thumb.append(check);
  track.append(thumb);
  button.append(track);
  if (!hideLabel) button.append(el('span', 'px-switch-label', label));
  button.addEventListener('click', () => {
    const next = !button.classList.contains('on');
    button.classList.toggle('on', next);
    button.setAttribute('aria-checked', String(next));
    onChange(next);
  });
  return button;
}

function segmented(options, selected, onPick) {
  const group = el('div', 'px-segmented');
  group.setAttribute('role', 'radiogroup');
  for (const option of options) {
    const isSelected = option.value === selected;
    const button = el('button', `px-segment${isSelected ? ' selected' : ''}`);
    button.type = 'button';
    button.dataset.value = option.value;
    button.setAttribute('role', 'radio');
    button.setAttribute('aria-checked', String(isSelected));
    if (isSelected) {
      const check = el('span', 'px-segment-check px-icon');
      check.innerHTML = icon('check', {size: 16});
      button.append(check);
    }
    button.append(el('span', 'px-segment-label', option.label));
    button.addEventListener('click', () => onPick(option.value));
    group.append(button);
  }
  return group;
}

function settingsRow(label, hint, control) {
  const row = el('div', 'px-settings-row');
  const text = el('div', 'px-settings-row-text');
  text.append(el('span', 'px-settings-row-label', label));
  if (hint) text.append(el('span', 'px-settings-row-hint', hint));
  row.append(text);
  if (control) row.append(control);
  return row;
}

function section(title, hint) {
  const node = el('section', 'px-settings-section');
  if (title) node.append(el('h3', 'px-settings-section-title', title));
  if (hint) node.append(el('p', 'px-settings-hint', hint));
  return node;
}

/** Confirmation modal. Returns a promise resolved with the user's choice. */
export function createConfirm({
  modal,
  titleElement,
  messageElement,
  confirmElement,
  confirmLabelElement,
  cancelButton,
  confirmButton,
}) {
  let settle = null;

  function finish(value) {
    if (!settle) return;
    const resolve = settle;
    settle = null;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.removeEventListener('keydown', onKey, true);
    resolve(value);
  }

  function onKey(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      finish(false);
    }
  }

  cancelButton.addEventListener('click', () => finish(false));
  confirmButton.addEventListener('click', () => finish(true));
  modal.addEventListener('click', (event) => {
    if (event.target === modal) finish(false);
  });

  return function confirm({
    title,
    message,
    confirmLabel = 'Confirm',
    danger = false,
  }) {
    titleElement.textContent = title;
    messageElement.textContent = message;
    confirmLabelElement.textContent = confirmLabel;
    confirmElement.classList.toggle('danger', danger);
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.addEventListener('keydown', onKey, true);
    requestAnimationFrame(() => cancelButton.focus());
    return new Promise((resolve) => {
      settle = resolve;
    });
  };
}

/** Bottom snackbar with an optional single action. */
export function createSnackbar(element) {
  const textElement = element.querySelector('#snackbar-text');
  const actionElement = element.querySelector('#snackbar-action');
  let timer = 0;
  let actionHandler = null;

  function hide() {
    window.clearTimeout(timer);
    element.classList.remove('show');
    actionHandler = null;
    window.setTimeout(() => {
      if (!element.classList.contains('show')) actionElement.hidden = true;
    }, 260);
  }

  function show(message, {actionLabel = '', onAction = null, duration = 3600} = {}) {
    textElement.textContent = message;
    actionHandler = onAction;
    actionElement.hidden = !actionLabel;
    actionElement.textContent = actionLabel;
    element.classList.add('show');
    window.clearTimeout(timer);
    if (duration > 0) timer = window.setTimeout(hide, duration);
  }

  actionElement.addEventListener('click', () => {
    const handler = actionHandler;
    hide();
    handler?.();
  });

  return {show, hide};
}

/**
 * Full-screen settings. The component owns a draft copy of the state, applies
 * tone/mode/language changes live through `onPreview`, and only persists when
 * Save is pressed.
 */
export function createSettings({
  panel,
  nav,
  main,
  saveButton,
  backButton,
  getState,
  onPreview,
  onSave,
  onClose,
  confirm,
  toast,
  history,
  onHistoryCleared,
}) {
  let draft = null;
  let base = null;
  let activeTab = 'links';
  let themesOpen = false;
  let busy = false;
  let artToken = 0;

  const body = panel.querySelector('.px-settings-body');

  const lang = () => draft?.settings.language ?? 'en';
  const tr = (key, vars) => t(lang(), key, vars);

  function isOpen() {
    return panel.classList.contains('open');
  }

  function isDirty() {
    return Boolean(draft) && JSON.stringify(draft) !== JSON.stringify(base);
  }

  function findCategory(id) {
    return draft.categories.find((category) => category.id === id);
  }

  function findLink(categoryId, linkId) {
    return findCategory(categoryId)?.links.find((link) => link.id === linkId);
  }

  function render(options = {}) {
    if (!draft) return;
    const top = body?.scrollTop ?? 0;
    buildNav();
    buildMain();
    if (body) {
      body.scrollTop = top;
      if (options.focus) {
        requestAnimationFrame(() => {
          const target = body.querySelector(options.focus);
          target?.focus();
          target?.scrollIntoView({block: 'nearest'});
        });
      }
    }
  }

  function buildNav() {
    nav.replaceChildren();
    nav.setAttribute('aria-label', tr('settings.title'));
    for (const tab of TABS) {
      const button = el('button', `px-nav-button${tab === activeTab ? ' active' : ''}`);
      button.type = 'button';
      button.dataset.tab = tab;
      button.innerHTML = icon(TAB_ICONS[tab], {size: 20});
      button.append(el('span', '', tr(`settings.tab.${tab}`)));
      button.addEventListener('click', () => {
        if (activeTab === tab) return;
        activeTab = tab;
        render();
      });
      nav.append(button);
    }
  }

  function buildMain() {
    main.replaceChildren();
    if (activeTab === 'links') {
      main.append(buildLinks());
    } else if (activeTab === 'appearance') {
      main.append(buildAppearance());
      paintArtwork();
    } else if (activeTab === 'about') {
      main.append(buildAbout());
    } else {
      main.append(buildData());
    }
  }

  /* ── Links ─────────────────────────────────────────────── */

  function buildLinks() {
    const fragment = document.createDocumentFragment();
    const intro = section(tr('settings.tab.links'), tr('settings.links.intro'));

    if (draft.categories.length === 0) {
      intro.append(el('p', 'px-settings-hint', tr('settings.links.empty')));
    }

    draft.categories.forEach((category, index) => {
      intro.append(buildCategory(category, index));
    });

    intro.append(
      textButton('plus', tr('settings.links.addCategory'), () => {
        const category = {
          id: uid('cat'),
          title: tr('settings.links.newCategory'),
          links: [],
        };
        draft.categories.push(category);
        render({
          focus: `[data-category="${CSS.escape(category.id)}"] [data-cat-title]`,
        });
      }),
    );

    fragment.append(intro);
    return fragment;
  }

  function buildCategory(category, index) {
    const node = el('div', 'px-category');
    node.dataset.category = category.id;

    const head = el('div', 'px-category-head');
    const title = textInput(category.title, {
      label: tr('settings.links.categoryName'),
      placeholder: tr('settings.links.categoryName'),
      onInput: (value) => {
        category.title = value;
      },
    });
    title.dataset.catTitle = '';
    head.append(field(title, 'folder'));

    const tools = el('div', 'px-category-tools');
    const up = iconButton('arrow-up', tr('settings.links.moveUp'), () => {
      if (index === 0) return;
      draft.categories[index] = draft.categories[index - 1];
      draft.categories[index - 1] = category;
      render({focus: `[data-category="${CSS.escape(category.id)}"] [data-cat-title]`});
    });
    up.disabled = index === 0;
    const down = iconButton('arrow-down', tr('settings.links.moveDown'), () => {
      if (index === draft.categories.length - 1) return;
      draft.categories[index] = draft.categories[index + 1];
      draft.categories[index + 1] = category;
      render({focus: `[data-category="${CSS.escape(category.id)}"] [data-cat-title]`});
    });
    down.disabled = index === draft.categories.length - 1;
    const remove = iconButton('trash', tr('settings.links.deleteCategory'), async () => {
      const ok = await confirm({
        title: tr('settings.links.deleteCategoryQ'),
        message: tr('settings.links.deleteCategoryMsg', {
          title: category.title,
          n: category.links.length,
        }),
        confirmLabel: tr('modal.delete'),
        danger: true,
      });
      if (!ok) return;
      draft.categories = draft.categories.filter((entry) => entry.id !== category.id);
      render();
    });
    remove.classList.add('px-danger');
    tools.append(up, down, remove);
    head.append(tools);
    node.append(head);

    const links = el('div', 'px-category-links');
    if (category.links.length === 0) {
      links.append(el('p', 'px-settings-hint', tr('settings.links.emptyCategory')));
    }
    category.links.forEach((link, linkIndex) => {
      links.append(buildLink(category, link, linkIndex));
    });
    links.append(
      textButton('plus', tr('settings.links.addLink'), () => {
        const link = {id: uid('link'), text: '', url: '', starred: false};
        category.links.push(link);
        render({
          focus: `[data-link="${CSS.escape(link.id)}"] [data-link-text]`,
        });
      }),
    );
    node.append(links);
    return node;
  }

  function buildLink(category, link, index) {
    const row = el('div', 'px-link-edit');
    row.dataset.link = link.id;

    const nameField = el('label', 'px-field-label');
    nameField.append(el('span', 'px-field-caption', tr('settings.links.name')));
    const nameInput = textInput(link.text, {
      label: tr('settings.links.name'),
      placeholder: tr('settings.links.name'),
      onInput: (value) => {
        link.text = value;
      },
    });
    nameInput.dataset.linkText = '';
    nameField.append(field(nameInput));

    const urlField = el('label', 'px-field-label');
    urlField.append(el('span', 'px-field-caption', tr('settings.links.url')));
    const urlInput = textInput(link.url, {
      label: tr('settings.links.url'),
      placeholder: 'https://example.com',
      onInput: (value) => {
        link.url = value;
      },
    });
    urlInput.dataset.linkUrl = '';
    urlInput.addEventListener('blur', () => {
      const safe = safeUrl(urlInput.value);
      if (safe && safe !== urlInput.value) {
        urlInput.value = safe;
        link.url = safe;
      }
    });
    urlField.append(field(urlInput));

    const tools = el('div', 'px-link-edit-tools');
    const up = iconButton('arrow-up', tr('settings.links.moveUp'), () => {
      if (index === 0) return;
      category.links[index] = category.links[index - 1];
      category.links[index - 1] = link;
      render({focus: `[data-link="${CSS.escape(link.id)}"] [data-link-text]`});
    });
    up.disabled = index === 0;
    const down = iconButton('arrow-down', tr('settings.links.moveDown'), () => {
      if (index === category.links.length - 1) return;
      category.links[index] = category.links[index + 1];
      category.links[index + 1] = link;
      render({focus: `[data-link="${CSS.escape(link.id)}"] [data-link-text]`});
    });
    down.disabled = index === category.links.length - 1;
    const remove = iconButton('trash', tr('settings.links.deleteLink'), () => {
      category.links = category.links.filter((entry) => entry.id !== link.id);
      render();
    });
    remove.classList.add('px-danger');
    tools.append(up, down, remove);

    row.append(nameField, urlField, tools);
    return row;
  }

  /* ── Appearance ────────────────────────────────────────── */

  function buildAppearance() {
    const fragment = document.createDocumentFragment();

    /* Tone + mode */
    const tone = section(tr('settings.tone.title'), tr('settings.tone.hint'));
    const toneRow = el('div', 'px-tone-row');
    const swatches = el('div', 'px-swatches');
    swatches.setAttribute('role', 'radiogroup');
    swatches.setAttribute('aria-label', tr('settings.tone.title'));

    for (const toneId of TONE_IDS) {
      const meta = findTone(toneId);
      const selected = !draft.settings.theme && draft.settings.tone === toneId;
      const button = el('button', `px-swatch${selected ? ' selected' : ''}`);
      button.type = 'button';
      button.dataset.tone = toneId;
      button.setAttribute('role', 'radio');
      button.setAttribute('aria-checked', String(selected));
      button.setAttribute('aria-label', meta.label);
      button.title = meta.label;
      const colors = swatchFor(toneId);
      const fill = el('span', 'px-swatch-fill');
      fill.style.background = `conic-gradient(from -90deg, ${colors.primary} 0 33.33%, ${colors.secondary} 33.33% 66.66%, ${colors.tertiary} 66.66% 100%)`;
      button.append(fill);
      if (selected) {
        const check = el('span', 'px-icon px-swatch-check');
        check.innerHTML = icon('check', {size: 18});
        button.append(check);
      }
      button.addEventListener('click', () => {
        draft.settings.theme = '';
        draft.settings.tone = toneId;
        onPreview(draft.settings);
        render();
      });
      swatches.append(button);
    }
    toneRow.append(swatches);
    tone.append(toneRow);
    tone.append(
      settingsRow(
        tr('settings.mode.label'),
        '',
        segmented(
          [
            {value: 'system', label: tr('settings.mode.system')},
            {value: 'light', label: tr('settings.mode.light')},
            {value: 'dark', label: tr('settings.mode.dark')},
          ],
          draft.settings.mode,
          (value) => {
            draft.settings.mode = value;
            onPreview(draft.settings);
            render();
          },
        ),
      ),
    );
    fragment.append(tone);

    /* Ready-made themes */
    const themesSection = section();
    const drawerId = 'ready-themes';
    const toggle = el('button', 'px-text-btn');
    toggle.type = 'button';
    toggle.setAttribute('aria-expanded', String(themesOpen));
    toggle.setAttribute('aria-controls', drawerId);
    toggle.innerHTML = icon(themesOpen ? 'chevron-up' : 'chevron-down', {size: 18});
    const toggleLabel = el('span', '', tr('settings.themes.toggle'));
    toggleLabel.append(el('span', 'px-theme-count', tr('settings.themes.count', {n: THEMES.length})));
    toggle.append(toggleLabel);
    toggle.addEventListener('click', () => {
      themesOpen = !themesOpen;
      render();
    });
    themesSection.append(toggle);

    const drawer = el('div', `px-theme-drawer${themesOpen ? ' open' : ''}`);
    drawer.id = drawerId;
    const drawerInner = el('div', 'px-theme-drawer-inner');
    const grid = el('div', 'px-theme-grid');
    grid.setAttribute('role', 'radiogroup');
    grid.setAttribute('aria-label', tr('settings.themes.toggle'));
    for (const theme of THEMES) {
      const selected = draft.settings.theme === theme.id;
      const tile = el('button', `px-theme-tile`);
      tile.type = 'button';
      tile.dataset.theme = theme.id;
      tile.setAttribute('role', 'radio');
      tile.setAttribute('aria-checked', String(selected));
      tile.setAttribute('aria-pressed', String(selected));
      tile.title = theme.name;

      const preview = el('div', 'px-theme-preview');
      preview.style.setProperty('--pv-bg', theme.preview.bg);
      preview.style.setProperty('--pv-surface', theme.preview.surface);
      preview.style.setProperty('--pv-primary', theme.preview.primary);
      preview.style.setProperty('--pv-text', theme.preview.text);
      preview.append(el('span', 'px-theme-bar'), el('span', 'px-theme-dot'));
      const soft = el('span', 'px-theme-dot px-theme-dot--soft');
      preview.append(soft);

      const nameRow = el('span', 'px-theme-name');
      nameRow.append(el('span', '', theme.name));
      const check = el('span', 'px-theme-check px-icon');
      check.innerHTML = icon('check', {size: 15});
      nameRow.append(check);

      tile.append(preview, nameRow);
      tile.addEventListener('click', () => {
        draft.settings.theme = theme.id;
        onPreview(draft.settings);
        render();
      });
      grid.append(tile);
    }
    drawerInner.append(grid);
    drawer.append(drawerInner);
    themesSection.append(drawer);
    fragment.append(themesSection);

    /* Search engine */
    const search = section(tr('settings.search.title'), tr('settings.search.hint'));
    const select = el('select', 'px-input px-select');
    select.setAttribute('aria-label', tr('settings.search.title'));
    for (const [id, config] of Object.entries(SEARCH_ENGINES)) {
      const option = el('option', '', config.label);
      option.value = id;
      if (draft.settings.searchEngine === id) option.selected = true;
      select.append(option);
    }
    select.addEventListener('change', () => {
      draft.settings.searchEngine = select.value;
    });
    const selectField = field(select, 'search');
    const caret = iconNode('chevron-down', 18);
    caret.classList.add('px-field-caret');
    selectField.append(caret);
    search.append(selectField);
    fragment.append(search);

    /* Language */
    const language = section(tr('settings.language.title'), tr('settings.language.hint'));
    language.append(
      segmented(
        LANGUAGES.map((code) => ({
          value: code,
          label: code === 'ru' ? 'Русский' : 'English',
        })),
        draft.settings.language,
        (value) => {
          if (draft.settings.language === value) return;
          draft.settings.language = value;
          applyI18n(value);
          onPreview(draft.settings);
          render();
        },
      ),
    );
    fragment.append(language);

    /* Clock */
    const clock = section(tr('settings.clock.title'));
    clock.append(
      settingsRow(
        tr('settings.clock.seconds'),
        '',
        switchControl(
          tr('settings.clock.seconds'),
          draft.settings.showSeconds,
          (value) => {
            draft.settings.showSeconds = value;
          },
          {hideLabel: true},
        ),
      ),
    );
    fragment.append(clock);

    /* Link list details */
    const links = section(tr('settings.links.title'));
    links.append(
      settingsRow(
        tr('settings.links.showUrls'),
        tr('settings.links.showUrlsHint'),
        switchControl(
          tr('settings.links.showUrls'),
          draft.settings.showUrls,
          (value) => {
            draft.settings.showUrls = value;
          },
          {hideLabel: true},
        ),
      ),
    );
    fragment.append(links);

    /* Artwork */
    fragment.append(buildArtwork());
    return fragment;
  }

  function artworkLabel(hero) {
    if (hero.type === 'builtin') {
      return WALLPAPERS.find((wallpaper) => wallpaper.id === hero.id)?.name ?? hero.id;
    }
    if (hero.type === 'url') {
      return tr('settings.artwork.linked', {url: hero.url});
    }
    if (hero.type === 'upload') {
      return tr('settings.artwork.uploaded', {name: hero.name || 'image'});
    }
    return tr('settings.artwork.isDefault');
  }

  function buildArtwork() {
    const node = section(tr('settings.artwork.title'), tr('settings.artwork.hint'));
    const grid = el('div', 'px-artwork');

    const preview = el('div', 'px-artwork-preview');
    const image = el('img');
    image.id = 'settings-artwork-image';
    image.alt = '';
    image.addEventListener('error', () => {
      if (!image.src.endsWith('cat.gif')) image.src = 'cat.gif';
    });
    preview.append(image);

    const body = el('div', 'px-artwork-body');
    const name = el('div', 'px-artwork-name');
    const actions = el('div', 'px-artwork-actions');
    const upload = el('input');
    upload.type = 'file';
    upload.accept = 'image/*';
    upload.hidden = true;

    const uploadButton = textButton(
      'upload',
      tr('settings.artwork.upload'),
      () => upload.click(),
      'px-tonal',
    );

    upload.addEventListener('change', async () => {
      const file = upload.files?.[0];
      upload.value = '';
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        toast(tr('settings.artwork.notImage'));
        return;
      }
      if (file.size > MAX_ARTWORK) {
        toast(tr('settings.artwork.tooLarge'));
        return;
      }
      try {
        await saveHeroImage(file);
        resetUploadUrl();
        draft.settings.hero = {type: 'upload', url: '', name: file.name, id: ''};
        paintArtwork();
        toast(tr('settings.artwork.updated'));
      } catch {
        toast(tr('settings.artwork.failed'));
      }
    });

    const urlRow = el('div', 'px-url-row');
    const urlInput = textInput(
      draft.settings.hero.type === 'url' ? draft.settings.hero.url : '',
      {label: tr('settings.artwork.url'), placeholder: 'https://example.com/image.jpg'},
    );
    const applyUrl = textButton(
      'arrow-up-right',
      tr('settings.artwork.useUrl'),
      () => {
        const value = safeUrl(urlInput.value);
        if (!/^https?:/i.test(value)) {
          toast(tr('settings.artwork.invalid'));
          return;
        }
        draft.settings.hero = {type: 'url', url: value, name: value, id: ''};
        paintArtwork();
        toast(tr('settings.artwork.updated'));
      },
      'px-tonal',
    );
    urlRow.append(field(urlInput, 'link'), applyUrl);

    actions.append(uploadButton);
    body.append(name, actions, upload, urlRow);

    const wallpapersTitle = el('div', 'px-settings-subhead', tr('settings.artwork.wallpapers'));
    const wallpapers = el('div', 'px-wallpapers');
    wallpapers.setAttribute('role', 'radiogroup');
    wallpapers.setAttribute('aria-label', tr('settings.artwork.wallpapers'));

    const makeWallpaper = (id, src, label) => {
      const button = el('button', 'px-wallpaper');
      button.type = 'button';
      button.dataset.wallpaper = id;
      button.setAttribute('role', 'radio');
      button.setAttribute('aria-label', label);
      button.title = label;
      const thumb = el('img');
      thumb.src = src;
      thumb.alt = '';
      thumb.loading = 'lazy';
      button.append(thumb, el('span', 'px-wallpaper-name', label));
      button.addEventListener('click', () => {
        draft.settings.hero =
          id === 'default'
            ? {type: 'default', url: '', name: '', id: ''}
            : {type: 'builtin', url: '', name: label, id};
        paintArtwork();
      });
      return button;
    };

    wallpapers.append(makeWallpaper('default', 'cat.gif', tr('settings.artwork.default')));
    for (const wallpaper of WALLPAPERS) {
      wallpapers.append(makeWallpaper(wallpaper.id, wallpaper.file, wallpaper.name));
    }
    body.append(wallpapersTitle, wallpapers);

    grid.append(preview, body);
    node.append(grid);
    paintArtwork();
    return node;
  }

  async function paintArtwork() {
    const scope = main.querySelector('.px-artwork');
    if (!scope || !draft) return;
    const token = ++artToken;
    const hero = draft.settings.hero;
    const src = await artworkSrc(hero);
    if (token !== artToken) return;
    const image = scope.querySelector('#settings-artwork-image');
    if (image) image.src = src;
    const name = scope.querySelector('.px-artwork-name');
    if (name) name.textContent = artworkLabel(hero);
    for (const button of scope.querySelectorAll('[data-wallpaper]')) {
      const id = button.dataset.wallpaper;
      const pressed =
        id === 'default'
          ? hero.type === 'default'
          : hero.type === 'builtin' && hero.id === id;
      button.setAttribute('aria-pressed', String(pressed));
      button.setAttribute('aria-checked', String(pressed));
    }
  }

  /* ── Data ──────────────────────────────────────────────── */

  function buildData() {
    const node = section(tr('settings.tab.data'), tr('settings.data.hint'));
    const actions = el('div', 'px-data-actions');

    const exportButton = textButton(
      'download',
      tr('settings.data.export'),
      () => {
        const json = exportState(normalize(draft));
        const blob = new Blob([json], {type: 'application/json'});
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = `startpage-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.append(anchor);
        anchor.click();
        anchor.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        toast(tr('settings.data.exported'));
      },
      'px-tonal',
    );

    const importInput = el('input');
    importInput.type = 'file';
    importInput.accept = 'application/json,.json';
    importInput.hidden = true;

    const importButton = textButton(
      'upload',
      tr('settings.data.import'),
      () => importInput.click(),
      'px-tonal',
    );

    importInput.addEventListener('change', async () => {
      const file = importInput.files?.[0];
      importInput.value = '';
      if (!file) return;
      let imported;
      try {
        imported = parseImport(await file.text());
      } catch (error) {
        const reason = error?.message;
        toast(
          reason === 'no-categories'
            ? tr('settings.data.noCategories')
            : reason === 'empty'
              ? tr('settings.data.emptyImport')
              : tr('settings.data.invalidJson'),
        );
        return;
      }
      const count = imported.categories.length;
      const ok = await confirm({
        title: tr('settings.data.importQ'),
        message: tr('settings.data.importMsg', {n: count}),
        confirmLabel: tr('settings.data.importAction'),
      });
      if (!ok) return;
      draft = clone(imported);
      themesOpen = Boolean(draft.settings.theme);
      activeTab = 'links';
      onPreview(draft.settings);
      render();
      toast(tr('settings.data.imported', {n: count}));
    });

    actions.append(exportButton, importButton, importInput);

    const resetButton = textButton(
      'restart',
      tr('settings.data.reset'),
      async () => {
        const ok = await confirm({
          title: tr('settings.data.resetQ'),
          message: tr('settings.data.resetMsg'),
          confirmLabel: tr('settings.data.resetAction'),
          danger: true,
        });
        if (!ok) return;
        draft.categories = clone(freshState().categories);
        render();
        toast(tr('settings.data.resetDone'));
      },
      'px-text-btn px-danger',
    );

    const heat = history.heatmap();
    const historyButton = textButton(
      'history',
      tr('settings.data.history'),
      async () => {
        const ok = await confirm({
          title: tr('settings.data.clearHistoryQ'),
          message: tr('settings.data.clearHistoryMsg'),
          confirmLabel: tr('settings.data.clearAction'),
          danger: true,
        });
        if (!ok) return;
        history.clear();
        onHistoryCleared?.();
        render();
        toast(tr('settings.data.historyCleared'));
      },
      'px-text-btn px-danger',
    );

    const dangerRow = el('div', 'px-data-actions');
    dangerRow.append(resetButton, historyButton);
    node.append(actions, dangerRow);
    node.append(el('p', 'px-data-note', tr('settings.data.historyHint', {opens: opensCount(lang(), heat.total)})));
    node.append(el('p', 'px-data-note', tr('settings.data.storage')));
    return node;
  }

  /* ── About ─────────────────────────────────────────────── */

  function eggUnlocked() {
    try {
      return localStorage.getItem(EGG_KEY) === '1';
    } catch {
      return false;
    }
  }

  function unlockEgg() {
    try {
      localStorage.setItem(EGG_KEY, '1');
    } catch {
      /* private mode: the cat still gets its confetti */
    }
  }

  function launchConfetti() {
    const layer = el('div', 'px-confetti');
    const palette = [
      '--px-primary',
      '--px-secondary',
      '--px-tertiary',
      '--px-primary-container',
      '--px-on-tertiary-container',
    ];
    for (let index = 0; index < 56; index += 1) {
      const piece = el('span', 'px-confetti-piece');
      const size = 6 + Math.random() * 7;
      piece.style.left = `${Math.random() * 100}vw`;
      piece.style.width = `${size}px`;
      piece.style.height = `${size}px`;
      piece.style.background = `var(${palette[index % palette.length]})`;
      piece.style.setProperty('--px-confetti-delay', `${Math.random() * 0.35}s`);
      piece.style.setProperty('--px-confetti-x', `${(Math.random() * 2 - 1) * 140}px`);
      piece.style.setProperty('--px-confetti-r', `${(Math.random() * 2 - 1) * 720}deg`);
      if (index % 3 === 0) piece.style.borderRadius = '50%';
      layer.append(piece);
    }
    document.body.append(layer);
    window.setTimeout(() => layer.remove(), 2400);
  }

  function aboutChip(iconName, label) {
    const chip = el('span', 'px-about-chip');
    chip.append(iconNode(iconName, 14), el('span', '', label));
    return chip;
  }

  function aboutLink(iconName, label, hint, href) {
    const link = el('a', 'px-about-link');
    link.href = href;
    link.target = '_blank';
    link.rel = 'noreferrer noopener';
    const badge = el('span', 'px-about-link-icon');
    badge.innerHTML = icon(iconName, {size: 19});
    const text = el('span', 'px-about-link-text');
    text.append(el('span', 'px-about-link-label', label));
    text.append(el('span', 'px-about-link-hint', hint));
    const arrow = iconNode('external', 18);
    arrow.classList.add('px-about-link-arrow');
    link.append(badge, text, arrow);
    return link;
  }

  function buildTerminal() {
    const node = section(tr('settings.about.terminal'), tr('settings.about.terminalHint'));
    const term = el('div', 'px-term');

    const head = el('div', 'px-term-head');
    head.append(el('span', 'px-term-dot'), el('span', 'px-term-dot'));
    head.append(el('span', 'px-term-dot'));
    head.append(el('span', 'px-term-title', tr('settings.about.term.title')));

    const log = el('div', 'px-term-log');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-live', 'polite');

    const form = el('form', 'px-term-form');
    form.append(el('span', 'px-term-prompt', '~ $'));
    const input = el('input', 'px-term-input');
    input.type = 'text';
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.setAttribute('aria-label', tr('settings.about.terminal'));
    form.append(input);

    const hint = el('div', 'px-term-hint', 'help · meow · repo · whoami · clear');

    const print = (text, className = '') => {
      for (const line of String(text).split('\n')) {
        log.append(el('div', `px-term-line${className ? ` ${className}` : ''}`, line));
      }
      log.scrollTop = log.scrollHeight;
    };

    const run = (raw) => {
      const command = raw.trim();
      if (!command) return;
      print(command, 'command');
      const name = command.toLowerCase().split(/\s+/)[0];
      if (name === 'help') {
        print(tr('settings.about.term.help'));
      } else if (name === 'repo') {
        print(tr('settings.about.term.repo', {url: REPO_URL}));
      } else if (name === 'whoami') {
        print(tr('settings.about.term.whoami'));
      } else if (name === 'sudo') {
        print(tr('settings.about.term.sudo'));
      } else if (name === 'clear') {
        log.replaceChildren();
      } else if (name === 'meow') {
        const first = !eggUnlocked();
        if (first) {
          unlockEgg();
          toast(tr('settings.about.egg'));
        }
        launchConfetti();
        print(
          first
            ? tr('settings.about.term.meow')
            : tr('settings.about.term.eggAgain'),
        );
      } else {
        print(tr('settings.about.term.unknown', {cmd: command}));
      }
    };

    print(tr('settings.about.term.welcome'));
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = input.value;
      input.value = '';
      run(value);
    });
    term.addEventListener('click', (event) => {
      if (event.target.closest('input, a, button')) return;
      input.focus();
    });

    term.append(head, log, form, hint);
    node.append(term);
    requestAnimationFrame(() => {
      log.scrollTop = log.scrollHeight;
    });
    return node;
  }

  function buildAbout() {
    const fragment = document.createDocumentFragment();

    const hero = section();
    const head = el('div', 'px-about-hero');
    const mark = el('div', 'px-about-mark', '~');
    const copy = el('div', 'px-about-copy');
    copy.append(el('div', 'px-about-brand', '~/startpage'));
    copy.append(el('p', 'px-about-tagline', tr('settings.about.tagline')));

    const meta = el('div', 'px-about-meta');
    meta.append(
      aboutChip('info', tr('settings.about.version', {version: APP_VERSION})),
      aboutChip('database', tr('settings.about.schema', {n: draft.version ?? 3})),
      aboutChip('sparkles', tr('settings.about.license')),
    );
    if (eggUnlocked()) meta.append(aboutChip('cat', tr('settings.about.eggChip')));
    copy.append(meta);

    head.append(mark, copy);
    hero.append(head);
    fragment.append(hero);

    const links = section(tr('settings.about.links'));
    const list = el('div', 'px-about-links');
    list.append(
      aboutLink(
        'github',
        tr('settings.about.repo'),
        tr('settings.about.repoHint'),
        REPO_URL,
      ),
      aboutLink(
        'bug',
        tr('settings.about.issues'),
        tr('settings.about.issuesHint'),
        ISSUES_URL,
      ),
    );
    links.append(list);
    fragment.append(links);

    const notes = section();
    notes.append(
      el('p', 'px-about-note', tr('settings.about.local')),
      el('p', 'px-about-note', tr('settings.about.storage')),
    );
    fragment.append(notes);

    fragment.append(buildTerminal());
    return fragment;
  }

  /* ── Lifecycle ─────────────────────────────────────────── */

  async function save() {
    if (!draft || busy) return;
    busy = true;
    try {
      const message = tr('settings.data.saved');
      const next = normalize(draft);
      const result = await onSave(next);
      if (result === false) return;
      draft = clone(next);
      base = clone(next);
      finishClose(true);
      toast(message);
    } finally {
      busy = false;
    }
  }

  function finishClose(saved) {
    panel.classList.remove('open');
    panel.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    draft = null;
    base = null;
    onClose?.(saved);
  }

  async function close() {
    if (!draft || busy) return;
    if (isDirty()) {
      const ok = await confirm({
        title: tr('modal.discardQ'),
        message: tr('modal.discardMsg'),
        confirmLabel: tr('modal.discard'),
        danger: true,
      });
      if (!ok) return;
    }
    finishClose(false);
  }

  function open(tab = 'links') {
    if (isOpen()) {
      if (tab && tab !== activeTab) {
        activeTab = tab;
        render();
      }
      return;
    }
    draft = clone(getState());
    base = clone(draft);
    activeTab = TABS.includes(tab) ? tab : 'links';
    themesOpen = Boolean(draft.settings.theme);
    panel.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    render();
    requestAnimationFrame(() => {
      panel.querySelector('.px-nav-button.active')?.focus();
    });
  }

  saveButton.addEventListener('click', save);
  backButton.addEventListener('click', close);

  return {
    open,
    close,
    isOpen,
    openTab: open,
    get isDirty() {
      return isDirty();
    },
  };
}
