/**
 * Tiny two-language dictionary. Keep keys flat so the settings preview can
 * repaint the interface without reloading the page.
 */

export const LANGUAGES = ['en', 'ru'];

export const STRINGS = {
  en: {
    'brand.hint': 'Your links, one quiet page.',
    'greeting.late': 'Up late',
    'greeting.morning': 'Good morning',
    'greeting.afternoon': 'Good afternoon',
    'greeting.evening': 'Good evening',
    'header.links': '{n} links',
    'header.starred': '{n} starred',

    'search.placeholder': 'Search or enter an address',
    'search.label': 'Search or enter an address',
    'search.suggestions': 'Search suggestions',
    'search.web': 'Web',
    'search.webFor': 'Search {engine} for “{query}”',
    'search.action': 'Search',

    'meter.all': 'all {n} starred',
    'meter.some': '{n} of {total} starred',
    'meter.none': 'nothing starred yet',

    'filter.label': 'Show bookmarks',
    'filter.all': 'All',
    'filter.starred': 'Starred',
    'filter.empty': 'No bookmarks here yet.',
    'filter.emptyStarred': 'No starred links yet. Tap the star on any bookmark to pin it here.',
    'filter.emptyCategory': 'No links in this category yet.',

    'bookmarks.title': 'Bookmarks',
    'bookmarks.add': 'Add link',
    'bookmarks.settings': 'Settings',
    'bookmarks.showUrls': 'URLs',
    'bookmarks.star': 'Star {name}',
    'bookmarks.unstar': 'Unstar {name}',
    'bookmarks.open': 'Open {name}',
    'bookmarks.links': '{n} links',

    'activity.title': 'Activity',
    'activity.summary': '{opens} in {weeks}',
    'activity.summaryZero': 'no opens in {weeks}',
    'activity.less': 'Less',
    'activity.more': 'More',
    'activity.dayTitle': '{date} · {opens}',
    'activity.quiet': 'a quiet day',
    'activity.openCount': '{opens}',
    'activity.empty': 'No links opened that day.',
    'activity.hint': 'Click a day to see what you opened.',

    'jump.title': 'Jump to',
    'jump.search': 'Search',
    'jump.chatgpt': 'ChatGPT',
    'jump.claude': 'Claude',
    'jump.gemini': 'Gemini',

    'recent.title': 'Where you left off',
    'recent.empty': 'Links you open will appear here.',
    'recent.justNow': 'just now',
    'recent.minutes': '{n} min ago',
    'recent.hours': '{n} h ago',
    'recent.yesterday': 'yesterday',
    'recent.days': '{n} days ago',

    'artwork.change': 'Change image',
    'artwork.choose': 'Choose artwork',
    'artwork.current': 'On the wall',

    'shelf.starred': 'Starred',
    'shelf.visited': 'Most visited',
    'shelf.open': 'Open {name}',

    'quick.title': 'Add a link',
    'quick.url': 'Paste a link',
    'quick.urlPlaceholder': 'https://example.com',
    'quick.name': 'Name (optional)',
    'quick.namePlaceholder': 'A short name',
    'quick.category': 'Category',
    'quick.add': 'Add',
    'quick.close': 'Close',
    'quick.added': 'Link added',
    'quick.invalid': 'Enter a valid link',
    'quick.duplicate': 'That link is already saved in this category',

    'settings.title': 'Settings',
    'settings.eyebrow': '~/startpage',
    'settings.save': 'Save',
    'settings.back': 'Back',
    'settings.tab.links': 'Links',
    'settings.tab.appearance': 'Appearance',
    'settings.tab.data': 'Data',
    'settings.tab.about': 'About',
    'settings.links.intro': 'Edit names and addresses. Reorder with the arrows. Changes apply when you press Save.',
    'settings.links.addCategory': 'Add category',
    'settings.links.newCategory': 'New category',
    'settings.links.categoryName': 'Category name',
    'settings.links.addLink': 'Add link',
    'settings.links.name': 'Name',
    'settings.links.url': 'Address',
    'settings.links.deleteCategory': 'Delete category',
    'settings.links.deleteCategoryQ': 'Delete category?',
    'settings.links.deleteCategoryMsg': '“{title}” and its {n} links will be removed.',
    'settings.links.deleteLink': 'Delete link',
    'settings.links.moveUp': 'Move link up',
    'settings.links.moveDown': 'Move link down',
    'settings.links.empty': 'No categories yet. Add one to get started.',
    'settings.links.emptyCategory': 'No links yet.',

    'settings.tone.title': 'Tone',
    'settings.tone.hint': 'One seed becomes a full tonal palette. Pick a colour, then choose light, dark, or follow the system.',
    'settings.mode.label': 'Mode',
    'settings.mode.system': 'System',
    'settings.mode.light': 'Light',
    'settings.mode.dark': 'Dark',
    'settings.themes.toggle': 'Ready-made themes',
    'settings.themes.hint': 'The original 40 palettes, still here as extra colour schemes.',
    'settings.themes.count': '{n} themes',
    'settings.search.title': 'Search engine',
    'settings.search.hint': 'Used for anything that does not look like a URL.',
    'settings.language.title': 'Language',
    'settings.language.hint': 'Interface and date language.',
    'settings.clock.title': 'Clock',
    'settings.clock.seconds': 'Show seconds',
    'settings.links.title': 'Links',
    'settings.links.showUrls': 'Show addresses',
    'settings.links.showUrlsHint': 'Show the URL under each bookmark name.',
    'settings.artwork.title': 'Artwork',
    'settings.artwork.hint': 'A GIF, a link, or one of the built-in wallpapers. Uploads stay in this browser (up to 24 MB).',
    'settings.artwork.upload': 'Upload',
    'settings.artwork.useUrl': 'Use URL',
    'settings.artwork.wallpapers': 'Wallpapers',
    'settings.artwork.default': 'Cat GIF',
    'settings.artwork.url': 'Image URL',
    'settings.artwork.updated': 'Artwork updated',
    'settings.artwork.defaultRestored': 'Default artwork restored',
    'settings.artwork.invalid': 'Enter a valid image URL',
    'settings.artwork.uploaded': 'Uploaded: {name}',
    'settings.artwork.linked': 'Linked: {url}',
    'settings.artwork.isDefault': 'Default: cat.gif',
    'settings.artwork.tooLarge': 'Images must be 24 MB or smaller.',
    'settings.artwork.notImage': 'Choose an image or GIF file.',
    'settings.artwork.failed': 'Could not use that image',

    'settings.data.hint': 'Bookmarks and settings live in this browser. Export a JSON copy to move them to another device.',
    'settings.data.export': 'Export JSON',
    'settings.data.import': 'Import JSON',
    'settings.data.reset': 'Reset to defaults',
    'settings.data.history': 'Clear open history',
    'settings.data.historyHint': '{opens} recorded over the last 26 weeks.',
    'settings.data.historyCleared': 'Open history cleared',
    'settings.data.exported': 'Exported as JSON',
    'settings.data.imported': 'Imported {n} categories. Press Save to keep them.',
    'settings.data.importQ': 'Import bookmarks?',
    'settings.data.importMsg': '{n} categories will replace the current draft. Press Save afterwards to keep them.',
    'settings.data.importAction': 'Import',
    'settings.data.invalidJson': 'The file is not valid JSON.',
    'settings.data.noCategories': 'No “categories” array found in the file.',
    'settings.data.emptyImport': 'The file does not contain any categories.',
    'settings.data.resetQ': 'Reset to defaults?',
    'settings.data.resetMsg': 'All categories and links in this draft will be replaced with the default set.',
    'settings.data.resetAction': 'Reset',
    'settings.data.resetDone': 'Defaults restored. Press Save to keep them.',
    'settings.data.clearHistoryQ': 'Clear open history?',
    'settings.data.clearHistoryMsg': 'The activity heatmap and recent links will start over. Bookmarks and stars are untouched.',
    'settings.data.clearAction': 'Clear',
    'settings.data.saved': 'Settings saved',
    'settings.data.storage': 'Stored locally in this browser.',

    'settings.about.tagline': 'A quiet start page: your links, a search box, a clock, and a small map of where you have been. Built with plain HTML, CSS and JavaScript.',
    'settings.about.links': 'Find it online',
    'settings.about.repo': 'Source code',
    'settings.about.repoHint': 'github.com/9loud/startpage',
    'settings.about.issues': 'Issues and ideas',
    'settings.about.issuesHint': 'Report a bug or suggest something',
    'settings.about.version': 'Version {version}',
    'settings.about.schema': 'Schema v{n}',
    'settings.about.license': 'MIT licensed',
    'settings.about.local': 'Bookmarks, settings and history stay in this browser. Nothing is uploaded and nothing is tracked.',
    'settings.about.storage': 'Stored in localStorage and IndexedDB on this device.',
    'settings.about.terminal': 'Terminal',
    'settings.about.terminalHint': 'A tiny console for people who read footers. Type help if you must.',
    'settings.about.term.title': 'visitor@startpage: ~',
    'settings.about.term.welcome': 'Welcome to ~/startpage. Type help to see what this thing can do.',
    'settings.about.term.help': 'help      show this list\nrepo      print the repository URL\nwhoami    tell you who you are\nclear     clear the screen\nsudo      try it\nmeow      ...',
    'settings.about.term.unknown': 'command not found: {cmd}. Try help.',
    'settings.about.term.repo': 'Source: {url}',
    'settings.about.term.whoami': 'you — someone who customises their start page instead of working.',
    'settings.about.term.sudo': 'Nice try. This page is entirely client-side; there is no sudo here.',
    'settings.about.term.meow': 'Meow. ฅ^•ﻌ•^ฅ  The cat has approved this page.',
    'settings.about.term.eggAgain': 'The cat is already out of the bag. ฅ^•ﻌ•^ฅ',
    'settings.about.egg': 'Easter egg unlocked · ฅ^•ﻌ•^ฅ',
    'settings.about.eggChip': 'cat approved',

    'modal.cancel': 'Cancel',
    'modal.delete': 'Delete',
    'modal.confirm': 'Confirm',
    'modal.discardQ': 'Discard changes?',
    'modal.discardMsg': 'Your unsaved edits will be lost.',
    'modal.discard': 'Discard',
    'modal.keep': 'Keep editing',

    'common.theme': 'Switch light or dark mode',
    'common.settings': 'Settings',
    'common.close': 'Close',
    'common.retry': 'Try again',
    'noscript': 'This start page uses JavaScript to load your bookmarks.',
  },
  ru: {
    'brand.hint': 'Ваши ссылки на одной тихой странице.',
    'greeting.late': 'Не спится',
    'greeting.morning': 'Доброе утро',
    'greeting.afternoon': 'Добрый день',
    'greeting.evening': 'Добрый вечер',
    'header.links': '{n} ссылок',
    'header.starred': '{n} избранных',

    'search.placeholder': 'Поиск или адрес сайта',
    'search.label': 'Поиск или адрес сайта',
    'search.suggestions': 'Подсказки поиска',
    'search.web': 'Веб',
    'search.webFor': 'Искать в {engine}: «{query}»',
    'search.action': 'Найти',

    'meter.all': 'все {n} в избранном',
    'meter.some': '{n} из {total} в избранном',
    'meter.none': 'в избранном пока пусто',

    'filter.label': 'Показать закладки',
    'filter.all': 'Все',
    'filter.starred': 'Избранное',
    'filter.empty': 'Здесь пока нет закладок.',
    'filter.emptyStarred': 'В избранном пока пусто. Нажмите звёздочку у любой закладки, чтобы закрепить её здесь.',
    'filter.emptyCategory': 'В этой категории пока нет ссылок.',

    'bookmarks.title': 'Закладки',
    'bookmarks.add': 'Добавить ссылку',
    'bookmarks.settings': 'Настройки',
    'bookmarks.showUrls': 'Адреса',
    'bookmarks.star': 'В избранное: {name}',
    'bookmarks.unstar': 'Убрать из избранного: {name}',
    'bookmarks.open': 'Открыть {name}',
    'bookmarks.links': '{n} ссылок',

    'activity.title': 'Активность',
    'activity.summary': '{opens} за {weeks}',
    'activity.summaryZero': 'нет переходов за {weeks}',
    'activity.less': 'Меньше',
    'activity.more': 'Больше',
    'activity.dayTitle': '{date} · {opens}',
    'activity.quiet': 'тихий день',
    'activity.openCount': '{opens}',
    'activity.empty': 'В этот день вы ничего не открывали.',
    'activity.hint': 'Нажмите на день, чтобы вспомнить, что открывали.',

    'jump.title': 'Быстрый переход',
    'jump.search': 'Поиск',
    'jump.chatgpt': 'ChatGPT',
    'jump.claude': 'Claude',
    'jump.gemini': 'Gemini',

    'recent.title': 'Где вы остановились',
    'recent.empty': 'Ссылки, которые вы открываете, появятся здесь.',
    'recent.justNow': 'только что',
    'recent.minutes': '{n} мин назад',
    'recent.hours': '{n} ч назад',
    'recent.yesterday': 'вчера',
    'recent.days': '{n} дн. назад',

    'artwork.change': 'Сменить изображение',
    'artwork.choose': 'Выбрать оформление',
    'artwork.current': 'На стене',

    'shelf.starred': 'Избранное',
    'shelf.visited': 'Чаще всего',
    'shelf.open': 'Открыть {name}',

    'quick.title': 'Добавить ссылку',
    'quick.url': 'Вставьте ссылку',
    'quick.urlPlaceholder': 'https://example.com',
    'quick.name': 'Название (необязательно)',
    'quick.namePlaceholder': 'Короткое имя',
    'quick.category': 'Категория',
    'quick.add': 'Добавить',
    'quick.close': 'Закрыть',
    'quick.added': 'Ссылка добавлена',
    'quick.invalid': 'Введите корректную ссылку',
    'quick.duplicate': 'Эта ссылка уже есть в выбранной категории',

    'settings.title': 'Настройки',
    'settings.eyebrow': '~/startpage',
    'settings.save': 'Сохранить',
    'settings.back': 'Назад',
    'settings.tab.links': 'Ссылки',
    'settings.tab.appearance': 'Вид',
    'settings.tab.data': 'Данные',
    'settings.tab.about': 'О системе',
    'settings.links.intro': 'Меняйте названия и адреса. Порядок — стрелками. Изменения применятся после сохранения.',
    'settings.links.addCategory': 'Добавить категорию',
    'settings.links.newCategory': 'Новая категория',
    'settings.links.categoryName': 'Название категории',
    'settings.links.addLink': 'Добавить ссылку',
    'settings.links.name': 'Название',
    'settings.links.url': 'Адрес',
    'settings.links.deleteCategory': 'Удалить категорию',
    'settings.links.deleteCategoryQ': 'Удалить категорию?',
    'settings.links.deleteCategoryMsg': '«{title}» и {n} ссылок будут удалены.',
    'settings.links.deleteLink': 'Удалить ссылку',
    'settings.links.moveUp': 'Переместить ссылку выше',
    'settings.links.moveDown': 'Переместить ссылку ниже',
    'settings.links.empty': 'Категорий пока нет. Добавьте первую.',
    'settings.links.emptyCategory': 'Ссылок пока нет.',

    'settings.tone.title': 'Тон',
    'settings.tone.hint': 'Один оттенок превращается в полную тональную палитру. Выберите цвет, а затем светлую, тёмную или системную тему.',
    'settings.mode.label': 'Режим',
    'settings.mode.system': 'Системный',
    'settings.mode.light': 'Светлый',
    'settings.mode.dark': 'Тёмный',
    'settings.themes.toggle': 'Готовые темы',
    'settings.themes.hint': 'Те самые 40 палитр — теперь как дополнительные цветовые схемы.',
    'settings.themes.count': '{n} тем',
    'settings.search.title': 'Поисковая система',
    'settings.search.hint': 'Используется для всего, что не похоже на адрес сайта.',
    'settings.language.title': 'Язык',
    'settings.language.hint': 'Язык интерфейса и дат.',
    'settings.clock.title': 'Часы',
    'settings.clock.seconds': 'Показывать секунды',
    'settings.links.title': 'Ссылки',
    'settings.links.showUrls': 'Показывать адреса',
    'settings.links.showUrlsHint': 'Показывать URL под названием каждой закладки.',
    'settings.artwork.title': 'Оформление',
    'settings.artwork.hint': 'GIF, ссылка или одна из встроенных обоев. Загрузки хранятся в этом браузере (до 24 МБ).',
    'settings.artwork.upload': 'Загрузить',
    'settings.artwork.useUrl': 'По ссылке',
    'settings.artwork.wallpapers': 'Обои',
    'settings.artwork.default': 'Кот',
    'settings.artwork.url': 'Ссылка на изображение',
    'settings.artwork.updated': 'Оформление обновлено',
    'settings.artwork.defaultRestored': 'Возвращён кот по умолчанию',
    'settings.artwork.invalid': 'Введите корректную ссылку на изображение',
    'settings.artwork.uploaded': 'Загружено: {name}',
    'settings.artwork.linked': 'По ссылке: {url}',
    'settings.artwork.isDefault': 'По умолчанию: cat.gif',
    'settings.artwork.tooLarge': 'Изображение должно быть не больше 24 МБ.',
    'settings.artwork.notImage': 'Выберите изображение или GIF.',
    'settings.artwork.failed': 'Не удалось использовать это изображение',

    'settings.data.hint': 'Закладки и настройки хранятся в этом браузере. Экспортируйте JSON, чтобы перенести их на другое устройство.',
    'settings.data.export': 'Экспорт JSON',
    'settings.data.import': 'Импорт JSON',
    'settings.data.reset': 'Сбросить к стандартным',
    'settings.data.history': 'Очистить историю',
    'settings.data.historyHint': 'За последние 26 недель записано: {opens}.',
    'settings.data.historyCleared': 'История переходов очищена',
    'settings.data.exported': 'Экспортировано в JSON',
    'settings.data.imported': 'Импортировано категорий: {n}. Нажмите «Сохранить».',
    'settings.data.importQ': 'Импортировать закладки?',
    'settings.data.importMsg': 'Категорий из файла: {n}. Они заменят текущий черновик. После импорта нажмите «Сохранить».',
    'settings.data.importAction': 'Импортировать',
    'settings.data.invalidJson': 'Файл не является корректным JSON.',
    'settings.data.noCategories': 'В файле нет массива «categories».',
    'settings.data.emptyImport': 'В файле нет ни одной категории.',
    'settings.data.resetQ': 'Сбросить к стандартным?',
    'settings.data.resetMsg': 'Все категории и ссылки в черновике будут заменены стандартным набором.',
    'settings.data.resetAction': 'Сбросить',
    'settings.data.resetDone': 'Стандартный набор восстановлен. Нажмите «Сохранить».',
    'settings.data.clearHistoryQ': 'Очистить историю переходов?',
    'settings.data.clearHistoryMsg': 'Тепловая карта и недавние ссылки начнутся заново. Закладки и избранное останутся.',
    'settings.data.clearAction': 'Очистить',
    'settings.data.saved': 'Настройки сохранены',
    'settings.data.storage': 'Хранится локально в этом браузере.',

    'settings.about.tagline': 'Тихая стартовая страница: ваши ссылки, поиск, часы и небольшая карта того, где вы были. Сделано на чистом HTML, CSS и JavaScript.',
    'settings.about.links': 'Где это живёт',
    'settings.about.repo': 'Исходный код',
    'settings.about.repoHint': 'github.com/9loud/startpage',
    'settings.about.issues': 'Ошибки и идеи',
    'settings.about.issuesHint': 'Сообщить о проблеме или предложить улучшение',
    'settings.about.version': 'Версия {version}',
    'settings.about.schema': 'Схема v{n}',
    'settings.about.license': 'Лицензия MIT',
    'settings.about.local': 'Закладки, настройки и история остаются в этом браузере. Ничего не загружается на сервер и не отслеживается.',
    'settings.about.storage': 'Хранится в localStorage и IndexedDB на этом устройстве.',
    'settings.about.terminal': 'Терминал',
    'settings.about.terminalHint': 'Крошечная консоль для тех, кто дочитывает до конца. Наберите help, если очень хочется.',
    'settings.about.term.title': 'visitor@startpage: ~',
    'settings.about.term.welcome': 'Добро пожаловать в ~/startpage. Наберите help, чтобы узнать, что здесь есть.',
    'settings.about.term.help': 'help      показать список команд\nrepo      показать ссылку на репозиторий\nwhoami    напомнить, кто вы\nclear     очистить экран\nsudo      попробуйте\nmeow      ...',
    'settings.about.term.unknown': 'команда не найдена: {cmd}. Попробуйте help.',
    'settings.about.term.repo': 'Исходники: {url}',
    'settings.about.term.whoami': 'вы — человек, который настраивает стартовую страницу вместо работы.',
    'settings.about.term.sudo': 'Не выйдет. Страница работает целиком в браузере, sudo здесь нет.',
    'settings.about.term.meow': 'Мяу. ฅ^•ﻌ•^ฅ  Кот одобряет эту страницу.',
    'settings.about.term.eggAgain': 'Кот уже давно не в мешке. ฅ^•ﻌ•^ฅ',
    'settings.about.egg': 'Пасхалка открыта · ฅ^•ﻌ•^ฅ',
    'settings.about.eggChip': 'кот одобряет',

    'modal.cancel': 'Отмена',
    'modal.delete': 'Удалить',
    'modal.confirm': 'Подтвердить',
    'modal.discardQ': 'Отменить изменения?',
    'modal.discardMsg': 'Несохранённые правки будут потеряны.',
    'modal.discard': 'Отменить',
    'modal.keep': 'Продолжить',

    'common.theme': 'Переключить светлый или тёмный режим',
    'common.settings': 'Настройки',
    'common.close': 'Закрыть',
    'common.retry': 'Повторить',
    'noscript': 'Этой странице нужен JavaScript, чтобы загрузить закладки.',
  },
};

export function isLanguage(lang) {
  return LANGUAGES.includes(lang);
}

export function normalizeLanguage(lang) {
  return isLanguage(lang) ? lang : 'en';
}

/** @param {string} lang @param {string} key @param {Record<string, string|number>} [vars] */
export function t(lang, key, vars = {}) {
  const dictionary = STRINGS[normalizeLanguage(lang)] ?? STRINGS.en;
  const template = dictionary[key] ?? STRINGS.en[key] ?? key;
  return template.replace(/\{(\w+)\}/g, (match, name) =>
    Object.hasOwn(vars, name) ? String(vars[name]) : match,
  );
}

/** English and Russian plural forms for counts. */
export function plural(lang, n, forms) {
  const value = Math.abs(Number(n) || 0);
  const [one, few, many] = forms;
  if (normalizeLanguage(lang) === 'ru') {
    const mod10 = value % 10;
    const mod100 = value % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
    return many;
  }
  return value === 1 ? one : many;
}

export function linksCount(lang, n) {
  if (normalizeLanguage(lang) === 'ru') {
    return `${n} ${plural(lang, n, ['ссылка', 'ссылки', 'ссылок'])}`;
  }
  return `${n} ${plural(lang, n, ['link', 'links', 'links'])}`;
}

export function starredCount(lang, n) {
  if (normalizeLanguage(lang) === 'ru') {
    return `${n} в избранном`;
  }
  return `${n} ${plural(lang, n, ['starred', 'starred', 'starred'])}`;
}

/** "1 open" / "2 opens" / "1 переход" / "5 переходов". */
export function opensCount(lang, n) {
  if (normalizeLanguage(lang) === 'ru') {
    return `${n} ${plural(lang, n, ['переход', 'перехода', 'переходов'])}`;
  }
  return `${n} ${plural(lang, n, ['open', 'opens', 'opens'])}`;
}

/** "1 week" / "26 weeks" / "1 неделю" / "26 недель". */
export function weeksCount(lang, n) {
  if (normalizeLanguage(lang) === 'ru') {
    return `${n} ${plural(lang, n, ['неделю', 'недели', 'недель'])}`;
  }
  return `${n} ${plural(lang, n, ['week', 'weeks', 'weeks'])}`;
}

/** Localised date helpers used by the badge, heatmap and detail sheet. */
export function localeOf(lang) {
  return normalizeLanguage(lang) === 'ru' ? 'ru-RU' : 'en-US';
}

export function weekdayLong(lang, date = new Date()) {
  return new Intl.DateTimeFormat(localeOf(lang), {weekday: 'long'}).format(date);
}

export function monthShort(lang, date = new Date()) {
  return new Intl.DateTimeFormat(localeOf(lang), {month: 'short'})
    .format(date)
    .replace('.', '');
}

export function longDate(lang, stamp) {
  return new Intl.DateTimeFormat(localeOf(lang), {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date(stamp));
}

export function shortDate(lang, stamp) {
  return new Intl.DateTimeFormat(localeOf(lang), {
    day: 'numeric',
    month: 'short',
  }).format(new Date(stamp));
}

export function relativeTime(lang, stamp, now = Date.now()) {
  const minutes = Math.floor((now - stamp) / 60000);
  if (minutes < 1) return t(lang, 'recent.justNow');
  if (minutes < 60) return t(lang, 'recent.minutes', {n: minutes});
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return t(lang, 'recent.hours', {n: hours});
  const days = Math.floor(hours / 24);
  if (days === 1) return t(lang, 'recent.yesterday');
  return t(lang, 'recent.days', {n: days});
}

/** Repaints static markup that opts into translation via data attributes. */
export function applyI18n(lang, root = document) {
  document.documentElement.lang = normalizeLanguage(lang);
  for (const node of root.querySelectorAll('[data-i18n]')) {
    node.textContent = t(lang, node.dataset.i18n);
  }
  for (const node of root.querySelectorAll('[data-i18n-placeholder]')) {
    node.setAttribute('placeholder', t(lang, node.dataset.i18nPlaceholder));
  }
  for (const node of root.querySelectorAll('[data-i18n-label]')) {
    node.setAttribute('aria-label', t(lang, node.dataset.i18nLabel));
  }
  for (const node of root.querySelectorAll('[data-i18n-title]')) {
    node.title = t(lang, node.dataset.i18nTitle);
  }
}
