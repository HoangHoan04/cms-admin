/**
 * Mở hộp thoại thì đưa con trỏ vào ô nhập đầu tiên. Không có ô nào thì giữ ở khung hộp thoại,
 * tránh làm nổi nút Đóng như thể người dùng vừa chọn nó.
 */
export const focusFirstInput = (event: Event) => {
  const box = event.currentTarget as HTMLElement | null;
  if (!box) return;
  event.preventDefault();
  const input = box.querySelector<HTMLElement>(
    "input:not([type=hidden]):not([type=checkbox]):not(:disabled), textarea:not(:disabled)",
  );
  (input ?? box).focus({ preventScroll: true });
};
