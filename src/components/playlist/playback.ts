import type { PlaylistItemDto, ZoneDto } from "@/dto";

/** Máy phát dùng 10 giây cho media không có thời lượng */
const DEFAULT_SECONDS = 10;

export const secondsOf = (item: Pick<PlaylistItemDto, "displayDuration">) =>
  item.displayDuration || DEFAULT_SECONDS;

export const itemsOfZone = (items: PlaylistItemDto[], zoneId: string) =>
  items.filter((i) => i.zoneId === zoneId).sort((a, b) => a.sortOrder - b.sortOrder);

export const totalSeconds = (items: PlaylistItemDto[]) =>
  items.reduce((sum, i) => sum + secondsOf(i), 0);

/** Vòng phát là thời gian để vùng dài nhất chạy hết một lượt */
export const loopSeconds = (items: PlaylistItemDto[], zones: ZoneDto[] = []) =>
  Math.max(0, ...zones.map((z) => totalSeconds(itemsOfZone(items, z.id))));

/** Media đang hiện ở giây `time`, và đã phát được bao lâu. Vùng ngắn tự lặp lại. */
export const itemAt = (zoneItems: PlaylistItemDto[], time: number) => {
  const total = totalSeconds(zoneItems);
  if (!total) return null;
  let rest = time % total;
  for (const item of zoneItems) {
    const seconds = secondsOf(item);
    if (rest < seconds) return { item, offset: rest, round: Math.floor(time / total) };
    rest -= seconds;
  }
  return null;
};
