/** Where the cable runs in the page margin, and how thick it is there. Shared by the hero and the page. */
export function tailOf(width: number): { x: number; line: number } {
  if (width < 1024) return { x: width - 10, line: width < 640 ? 6 : 8 };
  const site = width >= 1536 ? 1320 : 1120;
  const gutter = Math.max(0, (width - site) / 2) + 32;
  return { x: width - gutter + Math.min(gutter * 0.5, 56), line: 10 };
}
