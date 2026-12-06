/**
 * Local open history. It powers the activity heatmap, the "Where you left off"
 * card and the most-visited fallback for the shelf. Bookmarks and history are
 * deliberately separate stores so clearing history never touches a link.
 */

export const HISTORY_KEY = 'startpage.history.v1';
export const HISTORY_VERSION = 1;
export const DAY = 86400000;
export const WEEKS = 26;
const MAX_ENTRIES = 800;

export function startOfDay(value = Date.now()) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

export function dayKey(value = Date.now()) {
  const date = new Date(value);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function cleanEntry(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const url = typeof raw.url === 'string' ? raw.url : '';
  const ts = Number(raw.ts);
  if (!url || !Number.isFinite(ts)) return null;
  return {
    url,
    title: String(raw.title ?? '').slice(0, 160),
    ts,
  };
}

function read() {
  try {
    const raw = JSON.parse(localStorage.getItem(HISTORY_KEY) || 'null');
    const entries = Array.isArray(raw?.entries)
      ? raw.entries.map(cleanEntry).filter(Boolean)
      : [];
    return entries.sort((a, b) => b.ts - a.ts).slice(0, MAX_ENTRIES);
  } catch {
    return [];
  }
}

function write(entries) {
  try {
    localStorage.setItem(
      HISTORY_KEY,
      JSON.stringify({
        version: HISTORY_VERSION,
        entries: entries.slice(0, MAX_ENTRIES),
      }),
    );
  } catch (error) {
    console.warn('[history] Unable to persist history', error);
  }
}

export class History {
  constructor() {
    this.entries = read();
  }

  refresh() {
    this.entries = read();
    return this.entries;
  }

  /** Records one successful open and returns the fresh entry list. */
  record(link) {
    const entry = {
      url: String(link?.url ?? ''),
      title: String(link?.text || link?.title || link?.url || '').slice(0, 160),
      ts: Date.now(),
    };
    if (!entry.url) return this.entries;
    this.entries = [entry, ...this.entries].slice(0, MAX_ENTRIES);
    write(this.entries);
    return this.entries;
  }

  clear() {
    this.entries = [];
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch {
      /* storage may be unavailable */
    }
  }

  get total() {
    return this.entries.length;
  }

  countsByDay() {
    const counts = new Map();
    for (const entry of this.entries) {
      const key = dayKey(entry.ts);
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return counts;
  }

  forDay(key) {
    return this.entries.filter((entry) => dayKey(entry.ts) === key);
  }

  /** Latest entry per address, for the recent card. */
  recent(limit = 8) {
    const seen = new Set();
    const rows = [];
    for (const entry of this.entries) {
      if (seen.has(entry.url)) continue;
      seen.add(entry.url);
      rows.push(entry);
      if (rows.length >= limit) break;
    }
    return rows;
  }

  /** Most opened addresses, with a count and the last title seen. */
  mostVisited(limit = 4) {
    const map = new Map();
    for (const entry of this.entries) {
      const row = map.get(entry.url);
      if (row) {
        row.count += 1;
        if (entry.ts > row.ts) {
          row.ts = entry.ts;
          row.title = entry.title || row.title;
        }
      } else {
        map.set(entry.url, {
          url: entry.url,
          title: entry.title || entry.url,
          ts: entry.ts,
          count: 1,
        });
      }
    }
    return [...map.values()]
      .sort((a, b) => b.count - a.count || b.ts - a.ts)
      .slice(0, limit);
  }

  /**
   * 26 weeks of cells, laid out Monday-first like Pixel's heatmap.
   * Future cells are marked so the renderer can leave them blank.
   */
  heatmap(weeks = WEEKS) {
    const counts = this.countsByDay();
    const today = startOfDay();
    const weekday = (new Date(today).getDay() + 6) % 7;
    const monday = today - weekday * DAY;
    const start = monday - (weeks - 1) * 7 * DAY;

    let total = 0;
    let peak = 1;
    for (let index = 0; index < weeks * 7; index += 1) {
      const stamp = start + index * DAY;
      if (stamp > today) continue;
      const count = counts.get(dayKey(stamp)) || 0;
      total += count;
      peak = Math.max(peak, count);
    }

    const cells = [];
    for (let week = 0; week < weeks; week += 1) {
      for (let day = 0; day < 7; day += 1) {
        const stamp = start + (week * 7 + day) * DAY;
        if (stamp > today) {
          cells.push({stamp, key: '', count: 0, level: 0, future: true});
          continue;
        }
        const key = dayKey(stamp);
        const count = counts.get(key) || 0;
        const level = count === 0 ? 0 : Math.min(4, Math.ceil((count / peak) * 4));
        cells.push({stamp, key, count, level, future: false});
      }
    }

    return {weeks, start, today, cells, total, peak};
  }
}
