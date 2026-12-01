// Pictures for the NFT marketplace card (public/nft/). This is collection artwork shown on a
// marketplace the owner worked on; each piece belongs to its own creator.
export const collectibles: readonly string[] = Array.from(
  { length: 9 },
  (_, i) => `/nft/collectible-${String(i + 1).padStart(2, '0')}.webp`,
);

export const renderNftTiles = (): string =>
  collectibles.map((src, i) => `<span style="--i:${i}"><img src="${src}" alt="" width="640" height="640" loading="lazy"></span>`).join('');
