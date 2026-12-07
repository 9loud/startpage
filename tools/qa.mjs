import {chromium} from 'playwright-core';
import {mkdir} from 'node:fs/promises';

const EDGE =
  process.env.EDGE ??
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const BASE = process.env.BASE ?? 'http://localhost:8080/';
const OUT =
  process.env.OUT ?? 'C:\\Users\\Kirill\\AppData\\Local\\Temp\\opencode';

await mkdir(OUT, {recursive: true});

const results = [];
function check(name, condition, detail = '') {
  results.push({name, ok: Boolean(condition)});
  console.log(
    `${condition ? 'PASS' : 'FAIL'}  ${name}${condition ? '' : `  — ${detail}`}`,
  );
}

const browser = await chromium.launch({executablePath: EDGE, headless: true});
const errors = [];

async function newPage(context) {
  const page = await context.newPage();
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });
  await page.addInitScript(() => {
    window.__opened = [];
    window.open = (url) => {
      window.__opened.push(String(url));
      return null;
    };
    document.addEventListener(
      'click',
      (event) => {
        const anchor = event.target?.closest?.('a[target="_blank"]');
        if (anchor) event.preventDefault();
      },
      true,
    );
  });
  return page;
}

/* ── Desktop ───────────────────────────────────────────── */

const desktop = await browser.newContext({
  viewport: {width: 1440, height: 1000},
  colorScheme: 'dark',
});
const page = await newPage(desktop);
await page.goto(BASE, {waitUntil: 'domcontentloaded'});
await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
await page.waitForTimeout(400);

const boot = await page.evaluate(() => ({
  tone: document.documentElement.dataset.tone,
  theme: document.documentElement.dataset.theme ?? '',
  mode: document.documentElement.dataset.colorMode,
  lang: document.documentElement.lang,
  links: document.querySelectorAll('.px-link').length,
  chips: document.querySelectorAll('#bookmark-filters .px-chip').length,
  heat: document.querySelectorAll('#heatmap .px-cell:not(.px-void)').length,
  heatVoid: document.querySelectorAll('#heatmap .px-void').length,
  font: getComputedStyle(document.body).fontFamily,
  bg: getComputedStyle(document.body).backgroundColor,
  scrollWidth: document.documentElement.scrollWidth,
  innerWidth: window.innerWidth,
  headline: document.querySelector('#headline-note').textContent,
  clock: document.querySelector('#clock-time').textContent,
  meter: document.querySelector('#meter-note').textContent,
  suggestions: document.querySelectorAll('.px-suggestion').length,
  wallpapers: document.querySelectorAll('#artwork-frame img').length,
}));

check('booted without runtime flag missing', boot.tone === 'amber', `tone=${boot.tone}`);
check('no ready-made theme applied by default', boot.theme === '', boot.theme);
check('dark mode by default', boot.mode === 'dark', boot.mode);
check('English by default', boot.lang === 'en', boot.lang);
check('bookmarks rendered', boot.links > 0, `links=${boot.links}`);
check('filter chips rendered', boot.chips >= 2, `chips=${boot.chips}`);
check('heatmap has 26 weeks of cells', boot.heat + boot.heatVoid === 182, `cells=${boot.heat}`);
check('Roboto Flex is the body font', /Roboto Flex/.test(boot.font), boot.font);
check('page has no horizontal overflow', boot.scrollWidth <= boot.innerWidth);
check('headline shows link count', /\d+ links?/.test(boot.headline), boot.headline);
check('clock renders time', /^\d{2}:\d{2}/.test(boot.clock), boot.clock);
check('meter starts empty', /nothing starred/.test(boot.meter), boot.meter);
check('artwork image present', boot.wallpapers === 1);

await page.screenshot({path: `${OUT}/qa-desktop.png`, fullPage: true});

/* Search */
await page.click('#search-input');
await page.fill('#search-input', 'git');
await page.waitForTimeout(250);
const suggestions = await page.locator('.px-suggestion').count();
check('search shows suggestions', suggestions > 1, `suggestions=${suggestions}`);
await page.keyboard.press('ArrowDown');
const selected = await page.locator('.px-suggestion[aria-selected="true"]').count();
check('search selection follows keyboard', selected === 1);
await page.keyboard.press('Escape');
check(
  'Escape closes search panel',
  await page.evaluate(() => document.querySelector('#search-panel').hidden),
);
await page.screenshot({path: `${OUT}/qa-search.png`});

/* Quick add: rejects unsafe URL, then adds one */
const before = await page.locator('.px-link').count();
await page.click('#add-link');
await page.waitForTimeout(350);
check(
  'quick add sheet opens',
  await page.evaluate(() =>
    document.querySelector('#quick-add-sheet').classList.contains('open'),
  ),
);
await page.fill('#quick-url', 'javascript:alert(1)');
await page.click('#quick-add-form button[type="submit"]');
await page.waitForTimeout(250);
const rejected = await page.locator('.px-link').count();
check('unsafe URL is rejected', rejected === before, `${rejected} vs ${before}`);

await page.fill('#quick-url', 'example.com/qa-check');
await page.fill('#quick-name', 'QA Check');
await page.locator('#quick-cats .px-chip').nth(1).click();
await page.click('#quick-add-form button[type="submit"]');
await page.waitForTimeout(400);
const afterAdd = await page.evaluate(() => ({
  links: JSON.parse(localStorage.getItem('startpage.data.v3')).categories.flatMap(
    (category) => category.links,
  ).length,
  open: document.querySelector('#quick-add-sheet').classList.contains('open'),
  toast: document.querySelector('#snackbar-text').textContent,
}));
check('quick add inserts a link', afterAdd.links === before + 1, `${afterAdd.links}`);
check('quick add closes after submit', afterAdd.open === false);
check('quick add confirms with a toast', afterAdd.toast.length > 0, afterAdd.toast);
await page.screenshot({path: `${OUT}/qa-quick-add.png`});

/* Star */
await page.locator('.px-link-star').first().click();
await page.waitForTimeout(300);
const starred = await page.evaluate(() => ({
  meter: document.querySelector('#meter-note').textContent,
  shelf: document.querySelectorAll('#shelf-rail .px-tile').length,
  count: JSON.parse(localStorage.getItem('startpage.data.v3')).categories
    .flatMap((category) => category.links)
    .filter((link) => link.starred).length,
}));
check('star is persisted', starred.count === 1, `${starred.count}`);
check('meter reports the starred share', /1 of \d+ starred/.test(starred.meter), starred.meter);
check('starred shelf renders a tile', starred.shelf === 1, `${starred.shelf}`);

/* Open a link to record history */
await page.locator('a.px-link-main').first().click();
await page.waitForTimeout(400);
const history = await page.evaluate(() => ({
  href: document.querySelector('a.px-link-main').getAttribute('href'),
  target: document.querySelector('a.px-link-main').getAttribute('target'),
  recent: document.querySelectorAll('#recent-list .px-recent-row').length,
  filled: document.querySelectorAll(
    '#heatmap .px-l1, #heatmap .px-l2, #heatmap .px-l3, #heatmap .px-l4',
  ).length,
}));
check('bookmark links open in a new tab', /^https?:/.test(history.href ?? '') && history.target === '_blank', `${history.href} / ${history.target}`);
check('recent list records the open', history.recent === 1, `${history.recent}`);
check('heatmap fills the day', history.filled >= 1, `${history.filled}`);

await page
  .locator('#heatmap .px-l1, #heatmap .px-l2, #heatmap .px-l3, #heatmap .px-l4')
  .first()
  .click();
await page.waitForTimeout(350);
const detail = await page.evaluate(() => ({
  open: document.querySelector('#heat-detail').classList.contains('open'),
  rows: document.querySelectorAll('#heat-detail-list .px-detail-row').length,
  count: document.querySelector('#heat-detail-count').textContent,
}));
check('day detail opens', detail.open);
check('day detail lists the open', detail.rows === 1, `${detail.rows}`);
check('day detail uses singular grammar', /^1 open$/.test(detail.count), detail.count);
await page.screenshot({path: `${OUT}/qa-history.png`, fullPage: true});

/* Settings: dirty draft guard */
await page.click('#settings-button');
await page.waitForTimeout(400);
check(
  'settings overlay opens',
  await page.evaluate(() =>
    document.querySelector('#settings-panel').classList.contains('open'),
  ),
);
check(
  'settings has four tabs',
  (await page.locator('#settings-nav .px-nav-button').count()) === 4,
);
const nameInput = page.locator('#settings-main [data-link-text]').first();
await nameInput.fill('Draft rename');
await page.click('#settings-back');
await page.waitForTimeout(250);
check(
  'closing a dirty draft asks first',
  await page.evaluate(() => document.querySelector('#modal').classList.contains('open')),
);
await page.click('#modal-cancel');
await page.waitForTimeout(200);
check(
  'cancel keeps editing',
  await page.evaluate(() =>
    document.querySelector('#settings-panel').classList.contains('open'),
  ),
);
await page.click('#settings-back');
await page.waitForTimeout(200);
await page.click('#modal-confirm');
await page.waitForTimeout(300);
check(
  'discard closes settings',
  await page.evaluate(
    () => !document.querySelector('#settings-panel').classList.contains('open'),
  ),
);
check(
  'discard reverts the draft',
  (await page.locator('.px-link-title').first().textContent()) !== 'Draft rename',
);

/* Appearance */
await page.click('#settings-button');
await page.waitForTimeout(300);
await page.locator('#settings-nav [data-tab="appearance"]').click();
await page.waitForTimeout(250);
const appearance = await page.evaluate(() => ({
  swatches: document.querySelectorAll('#settings-main .px-swatch').length,
  modes: document.querySelectorAll('#settings-main .px-segment').length,
  wallpapers: document.querySelectorAll('#settings-main .px-wallpaper').length,
  themes: document.querySelectorAll('#settings-main .px-theme-drawer.open .px-theme-tile').length,
}));
check('six tone swatches', appearance.swatches === 6, `${appearance.swatches}`);
check('three mode segments plus language', appearance.modes === 5, `${appearance.modes}`);
check('four artwork choices', appearance.wallpapers === 4, `${appearance.wallpapers}`);
check('ready-made drawer starts closed', appearance.themes === 0, `${appearance.themes}`);
await page.screenshot({path: `${OUT}/qa-settings-appearance.png`});

/* Live tone preview (not saved yet) */
await page.locator('#settings-main .px-swatch[data-tone="ocean"]').click();
await page.waitForTimeout(300);
check(
  'tone previews live',
  await page.evaluate(() => document.documentElement.dataset.tone === 'ocean'),
);

/* Open the theme drawer and pick a ready-made theme */
await page.locator('#settings-main .px-text-btn').first().click();
await page.waitForTimeout(300);
const themeCount = await page.locator('#settings-main .px-theme-tile').count();
check('forty ready-made themes', themeCount === 40, `${themeCount}`);
await page.locator('#settings-main .px-theme-tile').nth(3).click();
await page.waitForTimeout(300);
check(
  'ready-made theme previews live',
  await page.evaluate(
    () =>
      document.documentElement.dataset.theme === 'gruvbox-dark' &&
      !document.documentElement.dataset.tone,
  ),
);
await page.screenshot({path: `${OUT}/qa-settings-themes.png`});

/* Wallpaper */
await page.locator('#settings-main .px-wallpaper[data-wallpaper="ocean-night"]').click();
await page.waitForTimeout(300);
const wallpaper = await page.getAttribute('#settings-artwork-image', 'src');
check('wallpaper selection previews', /ocean-night/.test(wallpaper ?? ''), wallpaper ?? '');
await page.screenshot({path: `${OUT}/qa-settings-artwork.png`});

/* Data tab */
await page.locator('#settings-nav [data-tab="data"]').click();
await page.waitForTimeout(250);
const data = await page.evaluate(() => ({
  actions: [...document.querySelectorAll('#settings-main .px-tonal, #settings-main .px-text-btn')]
    .map((node) => node.textContent.trim()),
  notes: [...document.querySelectorAll('#settings-main .px-data-note')].map((node) =>
    node.textContent.trim(),
  ),
}));
check('data tab exposes all actions', data.actions.length >= 4, data.actions.join(' / '));
check(
  'history hint uses plural grammar',
  /^1 open recorded/.test(data.notes[0] ?? ''),
  data.notes[0] ?? '',
);
await page.screenshot({path: `${OUT}/qa-settings-data.png`});

/* About tab + terminal easter egg */
await page.locator('#settings-nav [data-tab="about"]').click();
await page.waitForTimeout(250);
const about = await page.evaluate(() => ({
  repo: document.querySelector('#settings-main .px-about-link')?.href ?? '',
  chips: [...document.querySelectorAll('#settings-main .px-about-chip')].map((node) =>
    node.textContent.trim(),
  ),
  terminal: Boolean(document.querySelector('#settings-main .px-term-input')),
}));
check('about tab links to the repository', /github\.com\/9loud\/startpage/.test(about.repo), about.repo);
check('about tab shows version chips', about.chips.some((chip) => /Version/.test(chip)), about.chips.join(' / '));
check('about tab renders the terminal', about.terminal);
await page.locator('#settings-main .px-term-input').fill('help');
await page.locator('#settings-main .px-term-input').press('Enter');
await page.waitForTimeout(150);
const termHelp = await page.locator('#settings-main .px-term-line').allTextContents();
check('terminal help responds', termHelp.some((line) => /show this list/.test(line)), termHelp.join(' | '));
await page.locator('#settings-main .px-term-input').fill('meow');
await page.locator('#settings-main .px-term-input').press('Enter');
await page.waitForTimeout(250);
const egg = await page.evaluate(() => ({
  unlocked: localStorage.getItem('startpage.egg.v1'),
  confetti: Boolean(document.querySelector('.px-confetti')),
  lines: [...document.querySelectorAll('#settings-main .px-term-line')].map((node) =>
    node.textContent,
  ),
}));
check('meow unlocks the easter egg', egg.unlocked === '1', String(egg.unlocked));
check('meow launches confetti', egg.confetti);
check('meow answers in the terminal', egg.lines.some((line) => /Meow/.test(line)));
await page.screenshot({path: `${OUT}/qa-settings-about.png`});

/* Language, light mode, then save */
await page.locator('#settings-nav [data-tab="appearance"]').click();
await page.waitForTimeout(250);
await page.locator('#settings-main .px-segment').nth(1).click(); // Light
await page.waitForTimeout(300);
check(
  'light mode previews live',
  await page.evaluate(() => document.documentElement.dataset.colorMode === 'light'),
);
const segments = page.locator('#settings-main .px-segment');
await segments.nth(4).click(); // Русский
await page.waitForTimeout(400);
const ru = await page.evaluate(() => ({
  lang: document.documentElement.lang,
  greeting: document.querySelector('#header-greeting').textContent,
  nav: [...document.querySelectorAll('#settings-nav .px-nav-button')].map((node) =>
    node.textContent.trim(),
  ),
}));
check('language previews live', ru.lang === 'ru', ru.lang);
check('Russian greeting', ru.greeting.length > 0 && !/Good/.test(ru.greeting), ru.greeting);
check('Russian settings tabs', ru.nav.includes('Ссылки'), ru.nav.join(' / '));
check('Russian about tab', ru.nav.includes('О системе'), ru.nav.join(' / '));
await page.screenshot({path: `${OUT}/qa-settings-ru.png`});

await page.click('#settings-save');
await page.waitForTimeout(500);
check(
  'settings close after save',
  await page.evaluate(
    () => !document.querySelector('#settings-panel').classList.contains('open'),
  ),
);
const savedMain = await page.evaluate(() => ({
  theme: document.documentElement.dataset.theme,
  mode: document.documentElement.dataset.colorMode,
  lang: document.documentElement.lang,
  artwork: document.querySelector('#artwork-image').getAttribute('src'),
  scrollWidth: document.documentElement.scrollWidth,
  innerWidth: window.innerWidth,
}));
check('saved theme survives', savedMain.theme === 'gruvbox-dark', savedMain.theme);
check('saved mode survives', savedMain.mode === 'light', savedMain.mode);
check('saved language survives', savedMain.lang === 'ru', savedMain.lang);
check('saved artwork applies to the wall', /ocean-night/.test(savedMain.artwork ?? ''));
check('light mode has no horizontal overflow', savedMain.scrollWidth <= savedMain.innerWidth);
await page.screenshot({path: `${OUT}/qa-desktop-ru-light.png`, fullPage: true});

/* Reload persistence */
await page.reload({waitUntil: 'domcontentloaded'});
await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
await page.waitForTimeout(500);
const reloaded = await page.evaluate(() => ({
  theme: document.documentElement.dataset.theme,
  mode: document.documentElement.dataset.colorMode,
  lang: document.documentElement.lang,
  links: document.querySelectorAll('.px-link').length,
  starred: JSON.parse(localStorage.getItem('startpage.data.v3')).categories
    .flatMap((category) => category.links)
    .filter((link) => link.starred).length,
  recent: document.querySelectorAll('#recent-list .px-recent-row').length,
}));
check('theme persists across reload', reloaded.theme === 'gruvbox-dark', reloaded.theme);
check('mode persists across reload', reloaded.mode === 'light', reloaded.mode);
check('language persists across reload', reloaded.lang === 'ru', reloaded.lang);
check('bookmarks persist across reload', reloaded.links === before + 1, `${reloaded.links}`);
check('stars persist across reload', reloaded.starred === 1, `${reloaded.starred}`);
check('history persists across reload', reloaded.recent >= 1, `${reloaded.recent}`);

/* Theme toggle shortcut survives language switch */
await page.click('#theme-toggle');
await page.waitForTimeout(300);
check(
  'theme toggle switches back to dark',
  await page.evaluate(() => document.documentElement.dataset.colorMode === 'dark'),
);
await page.screenshot({path: `${OUT}/qa-desktop-ru-dark.png`, fullPage: true});

/* ── Mobile ────────────────────────────────────────────── */

const phoneContext = await browser.newContext({
  viewport: {width: 390, height: 844},
  colorScheme: 'dark',
  isMobile: true,
  hasTouch: true,
});
const phone = await newPage(phoneContext);
await phone.goto(BASE, {waitUntil: 'domcontentloaded'});
await phone.waitForFunction(() => document.documentElement.dataset.ready === 'true');
await phone.waitForTimeout(400);

const mobile = await phone.evaluate(() => ({
  scrollWidth: document.documentElement.scrollWidth,
  innerWidth: window.innerWidth,
  links: document.querySelectorAll('.px-link').length,
  quick: document.querySelectorAll('#quick-cats .px-chip').length,
}));
check('mobile has no horizontal overflow', mobile.scrollWidth <= mobile.innerWidth, `${mobile.scrollWidth}/${mobile.innerWidth}`);
check('mobile renders bookmarks', mobile.links > 0, `${mobile.links}`);
await phone.screenshot({path: `${OUT}/qa-mobile.png`, fullPage: true});

await phone.tap('#add-link');
await phone.waitForTimeout(400);
check(
  'mobile quick add opens',
  await phone.evaluate(() =>
    document.querySelector('#quick-add-sheet').classList.contains('open'),
  ),
);
await phone.screenshot({path: `${OUT}/qa-mobile-quick.png`});
await phone.keyboard.press('Escape');

await phone.tap('#settings-button');
await phone.waitForTimeout(400);
const mobileBar = await phone.evaluate(() => {
  const bar = document.querySelector('.px-settings-bar').getBoundingClientRect();
  const save = document.querySelector('#settings-save').getBoundingClientRect();
  const nav = document.querySelector('#settings-nav').getBoundingClientRect();
  const title = document.querySelector('#settings-title').getBoundingClientRect();
  return {
    bar: {w: Math.round(bar.width)},
    save: {w: Math.round(save.width), right: Math.round(save.right)},
    title: {w: Math.round(title.width), right: Math.round(title.right)},
    nav: {w: Math.round(nav.width), h: Math.round(nav.height)},
    overflow: document.documentElement.scrollWidth > window.innerWidth,
  };
});
check('mobile save button is compact', mobileBar.save.w < 160, `${mobileBar.save.w}px`);
check('mobile title is visible', mobileBar.title.w > 60, `${mobileBar.title.w}px`);
check('mobile tab row is visible', mobileBar.nav.h >= 40, `${mobileBar.nav.h}px`);
check('mobile settings do not overflow', !mobileBar.overflow);
await phone.screenshot({path: `${OUT}/qa-mobile-settings.png`});

await phone.locator('#settings-nav [data-tab="appearance"]').tap();
await phone.waitForTimeout(400);
const mobileAppearance = await phone.evaluate(() => ({
  scrollWidth: document.querySelector('.px-settings-body').scrollWidth,
  clientWidth: document.querySelector('.px-settings-body').clientWidth,
  swatches: document.querySelectorAll('#settings-main .px-swatch').length,
}));
check('mobile appearance tab fits', mobileAppearance.scrollWidth <= mobileAppearance.clientWidth);
check('mobile shows tone swatches', mobileAppearance.swatches === 6, `${mobileAppearance.swatches}`);
await phone.screenshot({path: `${OUT}/qa-mobile-appearance.png`});

/* ── Summary ───────────────────────────────────────────── */

check('no console or page errors', errors.length === 0, errors.join(' | '));

const failures = results.filter((result) => !result.ok);
console.log(
  `\n${results.length - failures.length}/${results.length} checks passed`,
);
if (failures.length) {
  console.log('\nFailures:');
  for (const failure of failures) console.log(`- ${failure.name}`);
}
console.log(`Screenshots: ${OUT}`);

await browser.close();
process.exitCode = failures.length ? 1 : 0;
