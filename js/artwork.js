/**
 * Resolves the artwork setting into something an <img> can show.
 *
 * Uploads live in IndexedDB as Blobs, so they are exposed through one cached
 * object URL. Call resetUploadUrl() after replacing or removing the upload.
 */

import {findWallpaper} from './defaults.js';
import {loadHeroImage} from './media.js';

const FALLBACK = 'cat.gif';

let uploadUrl = '';

export function resetUploadUrl() {
  if (uploadUrl) {
    URL.revokeObjectURL(uploadUrl);
    uploadUrl = '';
  }
}

/** @param {import('./store.js').Hero} hero */
export async function artworkSrc(hero) {
  if (hero?.type === 'builtin') {
    return findWallpaper(hero.id)?.file ?? FALLBACK;
  }
  if (hero?.type === 'url' && hero.url) {
    return hero.url;
  }
  if (hero?.type === 'upload') {
    if (!uploadUrl) {
      const blob = await loadHeroImage();
      if (blob) uploadUrl = URL.createObjectURL(blob);
    }
    return uploadUrl || FALLBACK;
  }
  return FALLBACK;
}
