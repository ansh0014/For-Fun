/** One quality profile controls all procedural assets and mesh density. */
export function bookQuality(lowTier: boolean) {
  return {
    clothSize: lowTier ? 512 : 1024,
    coverWidth: lowTier ? 1024 : 1536,
    coverHeight: lowTier ? 1365 : 2048,
    pageWidth: lowTier ? 512 : 1024,
    pageHeight: lowTier ? 720 : 1440,
    pageColumns: lowTier ? 24 : 48,
    pageRows: lowTier ? 6 : 12,
    anisotropy: lowTier ? 4 : 8,
    maxDpr: lowTier ? 1.5 : 2,
    shadowSize: lowTier ? 1024 : 2048,
  } as const;
}
export type BookQuality = ReturnType<typeof bookQuality>;
