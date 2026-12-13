/**
 * Unit tests for recognising a page whose code failed to download, and
 * reloading for the new version only once.
 */
import { isChunkLoadError, reloadForNewVersion } from "@/lib/chunkErrors";

const memoryStorage = () => {
  const values = new Map();
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
};

test("recognises the browsers' messages for a missing page file", () => {
  expect(isChunkLoadError(new TypeError("Failed to fetch dynamically imported module: /assets/Cart-1.js"))).toBe(true);
  expect(isChunkLoadError(new TypeError("error loading dynamically imported module"))).toBe(true);
  expect(isChunkLoadError(new TypeError("Importing a module script failed."))).toBe(true);
  expect(isChunkLoadError(new Error("Cannot read properties of undefined"))).toBe(false);
  expect(isChunkLoadError(null)).toBe(false);
});

test("reloads once, then not again straight away", () => {
  const storage = memoryStorage();
  const reload = vi.fn();

  expect(reloadForNewVersion(storage, reload)).toBe(true);
  expect(reloadForNewVersion(storage, reload)).toBe(false);
  expect(reload).toHaveBeenCalledTimes(1);
});
