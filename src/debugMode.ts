/** Hitbox / ledge overlays and other dev visuals — enabled with `?debug` in the URL. */
export function isDebugMode(): boolean {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).has("debug");
}

/** Evaluated once at module load (reload after changing the query string). */
export const DEBUG_MODE = isDebugMode();
