export const fallbackAssetUrl = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="100%" height="100%" fill="#f8f1e8"/><rect x="32" y="32" width="576" height="296" rx="24" fill="#fff" stroke="#c5a059" stroke-width="8"/><text x="50%" y="50%" dy="0.25em" fill="#610c1d" font-family="Inter,system-ui,sans-serif" font-size="32" text-anchor="middle">Image not available</text></svg>',
)}
`;

export function getAssetUrl(asset: { url?: string } | string | undefined): string {
  if (typeof asset === "string") return asset;
  return asset?.url ?? fallbackAssetUrl;
}
