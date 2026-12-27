import { parsePresets } from "../core/presets.js";

const PATIENCE_MS = 5_000;

/** Fetches the usual callers. No reply, or a useless one, is an empty list. */
export function createPresetsSource(fetch) {
  return {
    async load() {
      try {
        const response = await fetch("/api/presets", { signal: AbortSignal.timeout(PATIENCE_MS) });
        return response.ok ? parsePresets(await response.json()) : [];
      } catch {
        return [];
      }
    },
  };
}
