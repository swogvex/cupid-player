// Regenerates every sprite source: the shared set and the five themes.
// Run: pnpm art:build  (writes art/sprites and art/themes/*/sprites, then builds the PNGs)
await import("./shared.mjs");
for (const id of ["pink", "midnight", "lavender", "mint", "classic"]) await import(`./themes/${id}.mjs`);
