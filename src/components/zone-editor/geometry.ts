import type { ZoneDto } from "@/dto";

/** Mọi toạ độ của vùng tính theo phần trăm màn hình */
const FULL = 100;
const MIN_SIZE = 2;
const SNAP_DISTANCE = 1;

export type Handle = "nw" | "n" | "ne" | "w" | "e" | "sw" | "s" | "se";
export type DragMode = "move" | Handle;

export interface Guides {
  x?: number;
  y?: number;
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);
const round = (v: number) => Math.round(v * 100) / 100;

/** Đưa vùng về trong màn hình, làm tròn hai chữ số */
export const fitZone = (zone: ZoneDto): ZoneDto => {
  const width = clamp(round(zone.width), MIN_SIZE, FULL);
  const height = clamp(round(zone.height), MIN_SIZE, FULL);
  return {
    ...zone,
    width,
    height,
    x: round(clamp(zone.x, 0, FULL - width)),
    y: round(clamp(zone.y, 0, FULL - height)),
  };
};

const edgesOf = (zones: ZoneDto[], axis: "x" | "y") => {
  const size = axis === "x" ? "width" : "height";
  return [0, FULL / 2, FULL, ...zones.flatMap((z) => [z[axis], z[axis] + z[size]])];
};

/** Kéo vị trí về cạnh gần nhất, không có cạnh nào gần thì về phần trăm chẵn */
const snap = (value: number, edges: number[]) => {
  const near = edges.find((e) => Math.abs(e - value) <= SNAP_DISTANCE);
  return { value: near ?? Math.round(value), guide: near };
};

/** Bám theo cạnh đầu hoặc cạnh cuối của khối đang di chuyển, cạnh nào gần thì lấy */
const snapMove = (start: number, size: number, edges: number[]) => {
  const head = snap(start, edges);
  if (head.guide !== undefined) return { start: head.value, guide: head.guide };
  const tail = snap(start + size, edges);
  if (tail.guide !== undefined) return { start: tail.value - size, guide: tail.guide };
  return { start: head.value, guide: undefined };
};

/** Vùng mới sau khi kéo chuột một đoạn dx, dy (theo phần trăm) */
export const dragZone = (
  zone: ZoneDto,
  others: ZoneDto[],
  mode: DragMode,
  dx: number,
  dy: number,
  snapping: boolean,
): { zone: ZoneDto; guides: Guides } => {
  const guides: Guides = {};
  const xEdges = edgesOf(others, "x");
  const yEdges = edgesOf(others, "y");

  if (mode === "move") {
    let x = zone.x + dx;
    let y = zone.y + dy;
    if (snapping) {
      const sx = snapMove(x, zone.width, xEdges);
      const sy = snapMove(y, zone.height, yEdges);
      x = sx.start;
      y = sy.start;
      guides.x = sx.guide;
      guides.y = sy.guide;
    }
    return { zone: fitZone({ ...zone, x, y }), guides };
  }

  let left = zone.x;
  let top = zone.y;
  let right = zone.x + zone.width;
  let bottom = zone.y + zone.height;
  const pull = (value: number, edges: number[], axis: "x" | "y") => {
    if (!snapping) return value;
    const s = snap(value, edges);
    guides[axis] = s.guide;
    return s.value;
  };

  if (mode.includes("w")) left = clamp(pull(left + dx, xEdges, "x"), 0, right - MIN_SIZE);
  if (mode.includes("e")) right = clamp(pull(right + dx, xEdges, "x"), left + MIN_SIZE, FULL);
  if (mode.includes("n")) top = clamp(pull(top + dy, yEdges, "y"), 0, bottom - MIN_SIZE);
  if (mode.includes("s")) bottom = clamp(pull(bottom + dy, yEdges, "y"), top + MIN_SIZE, FULL);

  return {
    zone: fitZone({ ...zone, x: left, y: top, width: right - left, height: bottom - top }),
    guides,
  };
};

const overlaps = (a: Omit<ZoneDto, "id">, b: ZoneDto) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/** Khoảng trống lớn nhất còn lại trên màn hình */
const largestGap = (zones: ZoneDto[]) => {
  const sorted = (axis: "x" | "y") => [...new Set(edgesOf(zones, axis))].sort((a, b) => a - b);
  const [xs, ys] = [sorted("x"), sorted("y")];
  let best = { x: 0, y: 0, width: 0, height: 0 };
  for (const x of xs)
    for (const x2 of xs)
      for (const y of ys)
        for (const y2 of ys) {
          const rect = { x, y, width: x2 - x, height: y2 - y };
          if (rect.width < MIN_SIZE || rect.height < MIN_SIZE) continue;
          if (rect.width * rect.height <= best.width * best.height) continue;
          if (!zones.some((z) => overlaps(rect, z))) best = rect;
        }
  return best.width ? best : null;
};

const nextId = (zones: ZoneDto[]) =>
  String(Math.max(0, ...zones.map((z) => Number(z.id) || 0)) + 1);

/** Thêm vùng vào khoảng trống lớn nhất, hết chỗ thì đặt giữa màn hình */
export const addZone = (zones: ZoneDto[]): ZoneDto => {
  const rect = largestGap(zones) ?? { x: 35, y: 37, width: 30, height: 26 };
  return fitZone({ id: nextId(zones), label: `Vùng ${zones.length + 1}`, ...rect });
};

/** Chia đôi một vùng theo cạnh dài hơn */
export const splitZone = (zones: ZoneDto[], zone: ZoneDto, ratio: number): ZoneDto[] => {
  const wide = zone.width * ratio >= zone.height;
  const half = wide ? { width: zone.width / 2 } : { height: zone.height / 2 };
  const second = {
    ...zone,
    ...half,
    id: nextId(zones),
    label: `Vùng ${zones.length + 1}`,
    x: wide ? zone.x + zone.width / 2 : zone.x,
    y: wide ? zone.y : zone.y + zone.height / 2,
  };
  return zones.flatMap((z) =>
    z.id === zone.id ? [fitZone({ ...z, ...half }), fitZone(second)] : z,
  );
};
