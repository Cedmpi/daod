/** Puts the `base` from astro.config.mjs in front of a path like "/university". */
export const withBase = (path: string) =>
  import.meta.env.BASE_URL.replace(/\/$/, "") + path;
