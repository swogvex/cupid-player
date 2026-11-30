// Regenerates every sprite source: the shared set and every theme.
// Run: pnpm art:build  (writes art/sprites and art/themes/*/sprites, then builds the PNGs)
await import("./shared.mjs");
for (const id of ["pink", "midnight", "lavender", "mint", "classic", "abyss", "dragon", "oni", "axolotl", "terminal"]) await import(`./themes/${id}.mjs`);
