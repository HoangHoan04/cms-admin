/** Hình chữ nhật đúng tỉ lệ màn hình, cạnh dài bằng `size` px */
export function ScreenShape({
  width,
  height,
  size,
}: {
  width: number;
  height: number;
  size: number;
}) {
  const scale = size / Math.max(width, height, 1);
  return (
    <span
      aria-hidden
      style={{ width: Math.max(width * scale, 4), height: Math.max(height * scale, 4) }}
      className="block rounded-[3px] border border-primary bg-brand-soft"
    />
  );
}
