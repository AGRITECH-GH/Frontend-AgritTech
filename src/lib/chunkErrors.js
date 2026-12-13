/**
 * After a new deploy, the browser can ask for a page's code under its old
 * file name and fail. Reloading fetches the new files.
 */

const CHUNK_ERROR = /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk [\w-]+ failed/i;

const RELOADED_AT = "fb_chunk_reload_at";
const RELOAD_GAP_MS = 30_000;

export const isChunkLoadError = (error) => CHUNK_ERROR.test(`${error?.name || ""} ${error?.message || ""}`);

/**
 * Reloads the page once. Returns false, without reloading, when it already
 * did so in the last 30 seconds: the new files are failing too.
 */
export const reloadForNewVersion = (storage = window.sessionStorage, reload = () => window.location.reload()) => {
  const last = Number(storage.getItem(RELOADED_AT)) || 0;
  if (Date.now() - last < RELOAD_GAP_MS) return false;
  storage.setItem(RELOADED_AT, String(Date.now()));
  reload();
  return true;
};
